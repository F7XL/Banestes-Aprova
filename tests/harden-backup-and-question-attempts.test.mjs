import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = join(root, 'supabase/migrations');
const migrationName = '20261226120500_harden_backup_and_question_attempts.sql';
const migrationSql = readFileSync(join(migrationsDir, migrationName), 'utf8');
const previousMigration = '20261226112912_username_login_rate_limit.sql';

test('hardening migration is timestamped after the username-login rate-limit migration', () => {
  const files = readdirSync(migrationsDir).filter((name) => name.endsWith('.sql')).sort();
  assert.ok(files.includes(previousMigration));
  assert.ok(files.includes(migrationName));
  assert.ok(migrationName > previousMigration);
  assert.equal(files.at(-1), migrationName);
});

test('backup table hardening is conditional, revokes client roles, and enables RLS', () => {
  assert.match(migrationSql, /to_regclass\('public\.questions_backup_20261224'\) is not null/);
  assert.match(
    migrationSql,
    /revoke all on table public\.questions_backup_20261224 from public, anon, authenticated/,
  );
  assert.match(
    migrationSql,
    /alter table public\.questions_backup_20261224 enable row level security/,
  );
});

test('question attempt trigger is created only when the live insert columns exist', () => {
  for (const column of ['id', 'correct_option']) {
    assert.match(
      migrationSql,
      new RegExp(`table_name = 'questions'[\\s\\S]*column_name = '${column}'`),
    );
  }
  for (const column of ['question_id', 'selected_option', 'is_correct']) {
    assert.match(
      migrationSql,
      new RegExp(`table_name = 'question_attempts'[\\s\\S]*column_name = '${column}'`),
    );
  }
  assert.match(migrationSql, /if not \(v_questions_ready and v_attempts_ready\) then/);
});

test('server recomputes is_correct from questions.correct_option and falls back for unknown ids', () => {
  assert.match(migrationSql, /create or replace function public\.enforce_question_attempt_integrity\(\)/);
  assert.match(migrationSql, /returns trigger/);
  assert.match(migrationSql, /from public\.questions q/);
  assert.match(migrationSql, /q\.id = new\.question_id/);
  assert.match(migrationSql, /if not found then\s+return new;/);
  assert.match(
    migrationSql,
    /new\.is_correct := coalesce\(new\.selected_option::text = v_correct_option, false\);/,
  );
  assert.match(
    migrationSql,
    /before insert or update on public\.question_attempts/,
  );
  assert.match(migrationSql, /drop trigger if exists enforce_question_attempt_integrity/);
  assert.match(migrationSql, /security invoker/);
  assert.doesNotMatch(migrationSql, /security definer/);
});

test('migration SQL stays idempotent and balanced', () => {
  assert.match(migrationSql, /create or replace function public\.enforce_question_attempt_integrity/);
  assert.equal(
    [...migrationSql.matchAll(/\$\$/g)].length % 2,
    0,
    'dollar quotes must be balanced',
  );
  assert.equal(
    [...migrationSql.matchAll(/\$fn\$/g)].length,
    2,
  );
  assert.equal(
    [...migrationSql.matchAll(/\$body\$/g)].length,
    2,
  );
  assert.equal(
    [...migrationSql.matchAll(/\$trg\$/g)].length,
    2,
  );
  assert.doesNotMatch(migrationSql, /drop table/i);
  assert.doesNotMatch(migrationSql, /truncate/i);
});
