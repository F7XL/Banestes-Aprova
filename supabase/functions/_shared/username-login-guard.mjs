export const USERNAME_LOGIN_LIMIT = 5;
export const IP_LOGIN_LIMIT = 25;
export const LOGIN_RATE_WINDOW_MS = 15 * 60 * 1000;
export const INVALID_CREDENTIALS_ERROR = "Credenciais inválidas.";
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,19}$/;
export const IP_HASH_PATTERN = /^[a-f0-9]{64}$/;

export function clientIpFromHeaders(headers) {
  const read = (name) => {
    if (!headers) return "";
    if (typeof headers.get === "function") return String(headers.get(name) || "");
    const value = headers[name] ?? headers[name.toLowerCase()];
    return String(value || "");
  };

  const candidates = [
    read("cf-connecting-ip"),
    read("x-real-ip"),
    read("x-forwarded-for").split(",")[0],
  ];

  for (const candidate of candidates) {
    const ip = candidate.trim();
    if (ip) return ip;
  }
  return "unknown";
}

export async function hashLoginIp(ip, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(String(secret || "trilora-username-login")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`trilora-login-ip:${String(ip || "unknown")}`),
  );
  return [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function cloneBucket(bucket) {
  return bucket
    ? { windowStartedAt: bucket.windowStartedAt, attemptCount: bucket.attemptCount }
    : null;
}

export function createLoginRateLimiter(now = () => Date.now()) {
  const buckets = new Map();

  function readBucket(kind, key, currentTime) {
    const id = `${kind}:${key}`;
    const existing = buckets.get(id);
    if (!existing || existing.windowStartedAt <= currentTime - LOGIN_RATE_WINDOW_MS) {
      return { id, windowStartedAt: currentTime, attemptCount: 0 };
    }
    return { id, ...cloneBucket(existing) };
  }

  return {
    consume(username, ipHash) {
      if (!USERNAME_PATTERN.test(username) || !IP_HASH_PATTERN.test(ipHash)) {
        throw new Error("invalid_rate_limit_key");
      }

      const currentTime = now();
      const usernameBucket = readBucket("username", username, currentTime);
      const ipBucket = readBucket("ip", ipHash, currentTime);
      const locked =
        usernameBucket.attemptCount >= USERNAME_LOGIN_LIMIT ||
        ipBucket.attemptCount >= IP_LOGIN_LIMIT;

      if (!locked) {
        usernameBucket.attemptCount += 1;
        ipBucket.attemptCount += 1;
      }

      buckets.set(usernameBucket.id, {
        windowStartedAt: usernameBucket.windowStartedAt,
        attemptCount: usernameBucket.attemptCount,
      });
      buckets.set(ipBucket.id, {
        windowStartedAt: ipBucket.windowStartedAt,
        attemptCount: ipBucket.attemptCount,
      });

      return {
        allowed: !locked,
        usernameAttempts: usernameBucket.attemptCount,
        ipAttempts: ipBucket.attemptCount,
      };
    },
    resetUsername(username) {
      buckets.delete(`username:${username}`);
    },
  };
}
