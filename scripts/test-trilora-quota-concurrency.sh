#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must point to the disposable CI database}"

USER_ID="11111111-1111-4111-8111-111111111111"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
PIDS=()

psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -q \
  -c "INSERT INTO auth.users(id) VALUES ('$USER_ID');"

# Twelve independent database sessions race to consume a five-request quota.
for i in $(seq 1 12); do
  (
    psql "$DATABASE_URL" -X -A -t -q -v ON_ERROR_STOP=1 \
      -c "SET ROLE service_role; SELECT CASE WHEN (public.consume_trilora_ai_request('$USER_ID')->>'allowed')::boolean THEN 'true' ELSE 'false' END;" \
      > "$TMP_DIR/$i.out" 2> "$TMP_DIR/$i.err"
  ) &
  PIDS+=("$!")
done

for pid in "${PIDS[@]}"; do
  if ! wait "$pid"; then
    echo "FAIL: a concurrent quota request returned a database error."
    cat "$TMP_DIR"/*.err
    exit 1
  fi
done

ALLOWED="$(grep -hxc 'true' "$TMP_DIR"/*.out | awk '{s += $1} END {print s+0}')"
DENIED="$(grep -hxc 'false' "$TMP_DIR"/*.out | awk '{s += $1} END {print s+0}')"
USED="$(psql "$DATABASE_URL" -X -A -t -q -c "SELECT requests_used FROM public.trilora_ai_usage_daily WHERE user_id = '$USER_ID';" | tr -d '[:space:]')"

if [[ "$ALLOWED" != "5" || "$DENIED" != "7" || "$USED" != "5" ]]; then
  echo "FAIL: allowed=$ALLOWED denied=$DENIED persisted_usage=$USED (expected 5/7/5)"
  cat "$TMP_DIR"/*.out
  exit 1
fi

SIXTH="$(psql "$DATABASE_URL" -X -A -t -q -v ON_ERROR_STOP=1 \
  -c "SET ROLE service_role; SELECT CASE WHEN (public.consume_trilora_ai_request('$USER_ID')->>'allowed')::boolean THEN 'true' ELSE 'false' END;" | tr -d '[:space:]')"

if [[ "$SIXTH" != "false" ]]; then
  echo "FAIL: sixth request was not denied (result=$SIXTH)"
  exit 1
fi

echo "PASS: 12 concurrent requests -> 5 allowed, 7 denied; persisted usage=5; sixth request denied."
