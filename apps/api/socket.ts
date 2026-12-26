import { WebSocketServer, WebSocket } from "ws";
import type { FastifyInstance } from "fastify";
import { sequence } from "../../packages/shared";
import { redis, channel, match, replay, env, tick } from "./store";
export async function sockets(app: FastifyInstance) {
  const server = new WebSocketServer({ noServer: true, maxPayload: 1024 });
  const sub = redis.duplicate(),
    clients = new Map<WebSocket, { cursor: number; alive: boolean }>();
  await sub.subscribe(channel);
  let timer: ReturnType<typeof setInterval> | undefined;
  app.server.on("upgrade", (req, socket, head) => {
    if (!req.url?.startsWith("/ws?")) return socket.destroy();
    const u = new URL(req.url, env.ORIGIN),
      n = sequence.safeParse(u.searchParams.get("since") ?? undefined);
    if (
      clients.size >= 500 ||
      u.pathname != "/ws" ||
      u.searchParams.get("matchId") !== "demo" ||
      !n.success ||
      u.searchParams.getAll("since").length > 1 ||
      (req.headers.origin && req.headers.origin !== env.ORIGIN)
    )
      return socket.destroy();
    server.handleUpgrade(req, socket, head, (ws) => {
      clients.set(ws, { cursor: n.data, alive: true });
      if (process.env.VERCEL === "1" && clients.size === 1) {
        timer = setInterval(async () => {
          try {
            await tick();
            await flush();
          } catch (error) {
            app.log.error(error);
          }
        }, 3000);
      }
      ws.on("pong", () => {
        const c = clients.get(ws);
        if (c) c.alive = true;
      });
      ws.on("error", () => ws.terminate());
      ws.on("close", () => {
        clients.delete(ws);
        if (!clients.size) clearInterval(timer);
      });
      void flush();
    });
  });
  function send(ws: WebSocket, msg: string) {
    if (ws.readyState !== 1 || ws.bufferedAmount > 524288) {
      ws.terminate();
      return false;
    }
    ws.send(msg);
    return true;
  }
  // A cursor represents each subscriber's pending interval in the durable log.
  let busy = false;
  async function flush() {
    if (busy || !clients.size) return;
    busy = true;
    try {
      const { seq } = await match(),
        pages = new Map<number, ReturnType<typeof replay>>();
      await Promise.all(
        [...clients].map(async ([ws, c]) => {
          if (c.cursor > seq) return; // subscriber may have arrived after this snapshot
          if (c.cursor === seq) return;
          if (!pages.has(c.cursor)) pages.set(c.cursor, replay(c.cursor, seq));
          for (const b of await pages.get(c.cursor)!) {
            if (b.seq !== c.cursor + 1) return ws.close(1011);
            if (!send(ws, JSON.stringify(b))) break;
            c.cursor = b.seq;
          }
        }),
      );
    } catch (e) {
      app.log.error(e);
    } finally {
      busy = false;
    }
  }
  sub.on("message", (_, msg) => {
    if (JSON.parse(msg).type === "wake") void flush();
    else for (const ws of clients.keys()) send(ws, msg);
  });
  const poll = setInterval(flush, 200),
    ping = setInterval(() => {
      for (const [ws, c] of clients) {
        if (!c.alive) ws.terminate();
        else {
          c.alive = false;
          ws.ping();
        }
      }
    }, 15000);
  return () => {
    clearInterval(timer);
    clearInterval(poll);
    clearInterval(ping);
    sub.disconnect();
    for (const ws of clients.keys()) ws.terminate();
    server.close();
  };
}
