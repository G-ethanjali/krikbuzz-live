import WebSocket from "ws";
import assert from "node:assert/strict";
const origin = process.env.TEST_URL || "http://127.0.0.1:3000";
const [{ seq }] = await (await fetch(origin + "/api/matches")).json();
const start = Date.now(),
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
              const latency = Date.now() - Date.parse(b.at);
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
console.log({
  clients: 50,
  live,
  maxMs: max,
  replayed,
  p95: samples.sort((a, b) => a - b)[189],
  durationMs: Date.now() - start,
});
assert.equal(live, 200);
assert.ok(max < 1000);
