import WebSocket from "ws";
import assert from "node:assert/strict";
const origin = process.env.TEST_URL || "http://127.0.0.1:3000";
const remote = !["localhost", "127.0.0.1"].includes(new URL(origin).hostname);
// Bound server UTC at the start of a request using the next whole second
// after its uncached HTTP Date. Use monotonic elapsed time between samples.
async function bounds() {
  let low = -Infinity,
    high = Infinity;
  for (let i = 0; i < 12; i++) {
    const t = performance.now();
    const res = await fetch(origin + "/api/health?clock=" + Date.now(), {
      cache: "no-store",
    });
    const end = performance.now();
    assert.ok(res.ok && !Number(res.headers.get("age")));
    const utc = Date.parse(res.headers.get("date"));
    assert.ok(Number.isFinite(utc));
    low = Math.max(low, utc - end);
    high = Math.min(high, utc + 1000 - t);
    await res.text();
    await new Promise((resolve) => setTimeout(resolve, 73));
  }
  assert.ok(high >= low, "Inconsistent HTTP clock");
  return { low, high };
}
const before = remote ? await bounds() : null;
const [{ seq }] = await (await fetch(origin + "/api/matches")).json();
const start = performance.now(),
  samples = [];
let max = 0,
  replayed = 0,
  live = 0;
const timer = setTimeout(() => {
  console.error("timeout");
  process.exit(1);
}, 35000);
await Promise.all(
  Array.from(
    { length: 50 },
    (_, i) =>
      new Promise((resolve, reject) => {
        let cursor = Math.max(0, seq - 5);
        function connect() {
          const ws = new WebSocket(
            origin.replace("http", "ws") + "/ws?matchId=demo&since=" + cursor,
          );
          ws.on("error", reject);
          ws.on("message", (raw) => {
            const b = JSON.parse(raw);
            if (b.type !== "ball") return;
            assert.equal(b.seq, ++cursor);
            if (cursor <= seq || (i < 5 && cursor === seq + 2)) replayed++;
            else if (cursor > seq + 1 && !(i < 5 && cursor === seq + 3)) {
              const latency =
                (remote ? performance.now() : Date.now()) - Date.parse(b.at);
              max = Math.max(max, latency);
              samples.push(latency);
              live++;
            }
            if (i < 5 && cursor === seq + 1) {
              ws.close();
              setTimeout(connect, 4100);
            } else if (cursor >= seq + 5 + (i < 5 ? 2 : 0)) {
              ws.close();
              resolve();
            }
          });
        }
        connect();
      }),
  ),
);
clearTimeout(timer);
const durationMs = Math.round(performance.now() - start);
if (before) {
  const after = await bounds();
  const upper = Math.max(before.high, after.high);
  console.log({
    before,
    after,
    clock: "HTTP Date upper estimate, assumes synchronized edge and database",
  });
  for (let i = 0; i < samples.length; i++)
    samples[i] = Math.ceil(samples[i] + upper);
  max = Math.max(...samples);
}
console.log({
  clients: 50,
  live,
  maxMs: max,
  replayed,
  p95: samples.sort((a, b) => a - b)[189],
  durationMs,
});
assert.equal(live, 200);
assert.ok(samples[0] >= 0, "Clock skew invalidates latency measurement");
assert.ok(max < 1000);
