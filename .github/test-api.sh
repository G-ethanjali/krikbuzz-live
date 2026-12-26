#!/usr/bin/env bash
set -euo pipefail

log="${RUNNER_TEMP:-/tmp}/api.log"
node --import tsx apps/api/index.ts > "$log" 2>&1 &
pid=$!
cleanup() {
  local status=$?
  trap - EXIT
  kill "$pid" 2>/dev/null || :
  wait "$pid" 2>/dev/null || :
  if (( status != 0 )); then
    echo "API log (PID $pid)" >&2
    cat "$log" >&2
  fi
  exit "$status"
}
trap cleanup EXIT

url="http://$HOST:$PORT/api"
for attempt in {1..90}; do
  if ! kill -0 "$pid" 2>/dev/null; then
    echo "API process exited during startup" >&2
    exit 1
  fi
  if node --input-type=module - "$url" <<'NODE'
const signal = AbortSignal.timeout(2500);
async function get(path) {
  const response = await fetch(process.argv[2] + path, { signal });
  if (!response.ok) throw new Error(path + " HTTP " + response.status);
  return response.json();
}
try {
  const health = await get("/health");
  const ready = await get("/ready");
  const matches = await get("/matches");
  if (health.status !== "ok" || ready.status !== "ready" ||
      !matches.some(m => m.id === "demo" && m.seq >= 5)) process.exitCode = 1;
} catch (error) {
  console.error("Waiting for API:", error.message);
  process.exitCode = 1;
}
NODE
  then
    echo "API ready with five replayable deliveries (PID $pid)"
    break
  fi
  if (( attempt == 90 )); then
    echo "Timed out waiting for health, readiness and demo deliveries" >&2
    exit 1
  fi
  sleep 1
done

node tests/integration/api.mjs
node tests/integration/security.mjs
node tests/load/socket.mjs
npm run e2e
EXTENDED_QA=1 node tests/integration/recovery.mjs
kill -0 "$pid"
