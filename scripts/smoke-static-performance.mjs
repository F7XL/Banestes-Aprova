const previewUrl = process.env.TRILORA_PREVIEW_URL;
if (!previewUrl) {
  console.error("TRILORA_PREVIEW_URL must point to a local preview. Production hosts are not used.");
  process.exit(1);
}

const target = new URL(previewUrl);
if (!["127.0.0.1", "localhost"].includes(target.hostname)) {
  console.error(`Refusing to smoke-test non-local host: ${target.hostname}`);
  process.exit(1);
}
const concurrency = 5;
const rounds = 5;
const timings = [];
const failures = [];

async function requestOnce(index) {
  const started = performance.now();
  try {
    const response = await fetch(target, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
      headers: { "cache-control": "no-cache" },
    });
    const elapsed = performance.now() - started;
    timings.push(elapsed);
    if (!response.ok) failures.push(`request ${index}: HTTP ${response.status}`);
    const type = response.headers.get("content-type") || "";
    if (!type.includes("text/html")) failures.push(`request ${index}: unexpected content-type ${type}`);
    await response.arrayBuffer();
  } catch (error) {
    failures.push(`request ${index}: ${error?.message || String(error)}`);
  }
}

let index = 0;
for (let round = 0; round < rounds; round += 1) {
  const batch = Array.from({ length: concurrency }, () => requestOnce(++index));
  await Promise.all(batch);
}

timings.sort((a, b) => a - b);
const percentile = (p) => timings.length ? timings[Math.min(Math.ceil(p * timings.length) - 1, timings.length - 1)] : NaN;
const mean = timings.length ? timings.reduce((sum, value) => sum + value, 0) / timings.length : NaN;

console.log(`Static GET smoke test: ${target.origin}`);
console.log(`Requests: ${timings.length}/${rounds * concurrency}; concurrency: ${concurrency}`);
console.log(`Latency ms: mean=${mean.toFixed(1)}, p50=${percentile(0.50).toFixed(1)}, p95=${percentile(0.95).toFixed(1)}, max=${timings.at(-1)?.toFixed(1) ?? "n/a"}`);

if (failures.length || timings.length !== rounds * concurrency) {
  console.error(failures.join("\n") || "Incomplete request count");
  process.exitCode = 1;
} else {
  console.log("PASS: all static HTML requests returned HTTP success.");
}
