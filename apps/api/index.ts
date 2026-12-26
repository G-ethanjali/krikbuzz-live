import { Readable } from "node:stream";
import { randomUUID } from "node:crypto";
import Fastify from "fastify";
import jwt from "@fastify/jwt";
import helmet from "@fastify/helmet";
import limit from "@fastify/rate-limit";
import { resolve } from "node:path";
import { z } from "zod";
import { auth, fail, fan } from "./auth";
import { answer, comment, moderate, providerStatus } from "./ai";
import {
  db,
  env,
  id,
  init,
  locked,
  match,
  publish,
  redis,
  replay,
  state,
  tick,
} from "./store";
import { sockets } from "./socket";
import { prediction, sequence } from "../../packages/shared";
import { upcoming } from "../../packages/cricket-engine";
const app = Fastify({
  logger: {
    redact: ["req.headers.authorization"],
    serializers: {
      req(request) {
        return { method: request.method, path: request.url?.split("?")[0] };
      },
    },
  },
  bodyLimit: 4096,
  trustProxy:
    process.env.TRUST_PROXY === "1"
      ? (_ip: string, hop: number) => hop === 0
      : false,
});
await app.register(helmet, {
  contentSecurityPolicy: { directives: { "upgrade-insecure-requests": null } },
});
await app.register(limit, { redis, max: 300, timeWindow: 60000 });
await app.register(jwt, {
  secret: env.JWT_SECRET,
  sign: { algorithm: "HS256", expiresIn: "8h", iss: "krik", aud: "fans" },
  verify: { algorithms: ["HS256"], allowedIss: "krik", allowedAud: "fans" },
});
app.setErrorHandler((e: Error & { statusCode?: number }, req, res) => {
  const code = e instanceof z.ZodError ? 400 : e.statusCode || 500;
  if (code === 500) req.log.error(e);
  res.code(code).send({
    message:
      code === 400
        ? "Invalid input"
        : code === 429
          ? "Too many requests. Try again shortly."
          : code === 500
            ? "Server unavailable"
            : e.message,
  });
});
app.get("/api/ready", { config: { rateLimit: false } }, async () => {
  await redis.ping();
  await match();
  return { status: "ready" };
});
app.get("/api/health", async () => ({ status: "ok" }));
import { dashboard, owner } from "./dashboard";
auth(app);
app.get("/api/ai/status", async () => ({ status: providerStatus() }));
dashboard(app);
app.get("/api/matches", async () => {
  return [await match()];
});
const base = "/api/matches/demo/";
app.get(base + "balls", async (req, reply) => {
  const { since } = z.strictObject({ since: sequence }).parse(req.query);
  const { seq } = await match();
  async function* stream() {
    let cursor = since;
    yield '{"balls":[';
    while (cursor < seq) {
      const page = await replay(cursor, seq);
      if (!page.length) throw Error("Missing replay page");
      for (const ball of page) {
        if (ball.seq !== cursor + 1) throw Error("Missing delivery");
        yield (cursor === since ? "" : ",") + JSON.stringify(ball);
        cursor = ball.seq;
      }
    }
    yield "]}";
  }
  return reply
    .type("application/json")
    .send(Readable.from(stream(), { objectMode: false }));
});
app.post(base + "simulate", async (req) => {
  const adminId = await owner(req);
  const { running } = z
    .strictObject({ running: z.boolean().default(true) })
    .parse(req.body ?? {});
  const [result] = await db.$transaction([
    db.match.update({
      where: { id },
      data: { running },
      select: { running: true },
    }),
    db.adminAudit.create({
      data: {
        adminId,
        action: running ? "start" : "stop",
        target: id,
        outcome: "success",
      },
    }),
  ]);
  return result;
});
app.post(base + "predictions", async (req) => {
  const user = await fan(req),
    p = prediction.parse(req.body);
  return locked(async (tx, m) => {
    const s = state(m),
      next = upcoming(s);
    if (next?.over !== p.over || next.innings !== p.innings)
      fail(409, "Over locked or unavailable");
    const [pick] = await tx.pick.createManyAndReturn({
      data: [{ ...p, userId: user.id, cycle: s.cycle, matchId: id }],
      skipDuplicates: true,
    });
    return pick ?? fail(409, "Already predicted");
  });
});
app.get(base + "predictions", async (req) =>
  db.pick.findMany({
    where: {
      matchId: id,
      userId: (await fan(req)).id,
      cycle: state(await match()).cycle,
    },
    orderBy: [{ innings: "desc" }, { over: "desc" }],
    take: 40,
  }),
);
app.get(
  base + "leaderboard",
  async () =>
    db.$queryRaw`SELECT p."userId",u.name,sum(points)::int points,count(*)::int settled,count(*) filter(where points=10)::int correct FROM "Pick" p JOIN "User" u ON u.id=p."userId" WHERE "matchId"=${id} and cycle=${state(await match()).cycle} AND points is not null GROUP BY p."userId",u.name ORDER BY points DESC, correct DESC,p."userId" LIMIT 500`,
);
const select = {
  id: true,
  text: true,
  at: true,
  user: { select: { name: true } },
};
app.get(base + "chat", async () =>
  db.chat.findMany({
    where: { matchId: id },
    orderBy: { id: "desc" },
    take: 50,
    select,
  }),
);
app.post(base + "chat", async (req) => {
  const userId = (await fan(req)).id;
  const { text } = z
    .strictObject({ text: z.string().trim().min(1).max(300) })
    .parse(req.body);
  const count = await redis.eval(
    `local t=redis.call('TIME')
    local now=t[1]*1000000+t[2]
    redis.call('ZREMRANGEBYSCORE',KEYS[1],'-inf',now-10000000)
    local n=redis.call('ZCARD',KEYS[1])
    if n>=5 then return 6 end
    redis.call('ZADD',KEYS[1],now,ARGV[1])
    redis.call('EXPIRE',KEYS[1],10)
    return n+1`,
    1,
    "chat:rolling:" + userId,
    randomUUID(),
  );
  if (Number(count) > 5) fail(429, "Slow down");
  await moderate(text);
  const message = await db.chat.create({
    data: { matchId: id, userId, text },
    select,
  });
  publish("chat", { message });
  return message;
});
app.post(
  base + "ask",
  { config: { rateLimit: { max: 20, timeWindow: 60000 } } },
  async (req) => {
    await fan(req);
    const { question } = z
      .strictObject({ question: z.string().trim().min(1).max(500) })
      .parse(req.body);
    return { answer: await answer(state(await match()), question) };
  },
);
const hosted = process.env.VERCEL === "1";
if (!hosted) {
  const { default: serve } = await import("@fastify/static");
  await app.register(serve, { root: resolve("apps/web/dist") });
  app.get("/admin", (_, reply) => reply.sendFile("index.html"));
}
await init();
const stop = await sockets(app);
function job(fn: () => Promise<void>, ms: number) {
  let busy = false;
  return setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      await fn();
    } catch (e) {
      app.log.error(e);
    } finally {
      busy = false;
    }
  }, ms);
}
const sim = job(tick, 200),
  worker = job(comment, 1000);
if (hosted) await app.ready();
else
  await app.listen({
    port: Number(process.env.PORT || 3000),
    host: process.env.HOST || "127.0.0.1",
  });
export default app.server;
async function close() {
  clearInterval(sim);
  clearInterval(worker);
  stop();
  await app.close();
  redis.disconnect();
  await db.$disconnect();
}
process.once("SIGTERM", close);
process.once("SIGINT", close);
