import WebSocket from "ws";
import assert from "node:assert/strict";
const origin = process.env.TEST_URL || "http://127.0.0.1:3000";
const [{ seq }] = await (await fetch(origin + "/api/matches")).json();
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
            if (cursor <= seq) replayed++;
            else if (cursor > seq + 1) {
              max = Math.max(max, Date.now() - Date.parse(b.at));
              live++;
            }
            if (i === 0 && cursor === seq + 1) {
              ws.close();
              setTimeout(connect, 800);
            } else if (cursor >= seq + 5) {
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
console.log({ clients: 50, live, maxMs: max, replayed });
assert.equal(live, 200);
assert.ok(max < 1000);
