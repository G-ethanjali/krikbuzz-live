import "dotenv/config";
import { PrismaClient, Prisma } from "@prisma/client";
import Redis from "ioredis";
import { z } from "zod";
import {
  fresh,
  play,
  type State,
  type Delivery,
} from "../../packages/cricket-engine";
import { points } from "../../packages/shared";
export const env = z
  .object({
    REDIS_URL: z.string().url(),
    JWT_SECRET: z.string().min(32),
    ORIGIN: z.string().url(),
  })
  .parse(process.env);
export const db = new PrismaClient(),
  redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1 });
export const id = "demo",
  channel = process.env.CHANNEL || "krik:" + id;
export function publish(type: string, data: object = {}) {
  redis.publish(channel, JSON.stringify({ type, ...data })).catch(() => {});
}
export const match = () => db.match.findUniqueOrThrow({ where: { id } });
export const state = (m: { state: Prisma.JsonValue }) =>
  m.state as unknown as State;
export function locked<T>(
  fn: (
    tx: Prisma.TransactionClient,
    m: Awaited<ReturnType<typeof match>>,
  ) => Promise<T>,
) {
  return db.$transaction(async (tx) => {
    // A suspended function cannot run Prisma's client-side rollback timer.
    if (process.env.VERCEL === "1") {
      await tx.$executeRaw`SET LOCAL idle_in_transaction_session_timeout = '8s'`;
      await tx.$executeRaw`SET LOCAL lock_timeout = '3s'`;
    }
    await tx.$queryRaw`SELECT id FROM "Match" WHERE id=${id} FOR UPDATE`;
    return fn(tx, await tx.match.findUniqueOrThrow({ where: { id } }));
  });
}
export async function init() {
  await db.match.upsert({
    where: { id },
    create: { id, state: fresh() },
    update: {},
  });
}
let nextDue = 0;
export async function tick() {
  // The persisted deadline still gates every delivery under the row lock.
  if (Date.now() < nextDue) return;
  const current = await db.match.findUniqueOrThrow({
    where: { id },
    select: { running: true, due: true },
  });
  nextDue = +current.due;
  if (!current.running || nextDue > Date.now()) return;
  const ball = await locked(async (tx, m) => {
    if (!m.running || +m.due > Date.now()) return;
    const s = state(m),
      seq = m.seq + 1,
      b = play(s, seq);
    await tx.ball.create({
      data: { matchId: id, seq, cycle: s.cycle, data: b },
      select: { seq: true },
    });
    if (b.closed) {
      const where = {
        matchId: id,
        cycle: s.cycle,
        innings: b.innings,
        over: b.over,
        points: null,
      };
      for (const bucket of ["0-5", "6-10", "11+"])
        await tx.pick.updateMany({
          where: { ...where, bucket },
          data: { points: points(b.total, bucket), total: b.total },
        });
    }
    const updated = await tx.match.update({
      where: { id },
      data: { seq, state: s, due: new Date(Date.now() + 2450) },
      select: { due: true },
    });
    nextDue = +updated.due;
    return b;
  });
  if (ball) {
    publish("wake");
    if (ball.closed) publish("leaderboard", { seq: ball.seq });
  }
}
export async function replay(since: number, through: number, take = 256) {
  const rows = await db.ball.findMany({
    where: {
      matchId: id,
      seq: { gt: since, lte: Math.min(2147483647, through) },
    },
    orderBy: { seq: "asc" },
    take,
  });
  return rows.map((x) => ({
    type: "ball",
    ...(x.data as unknown as Delivery),
    at: x.at,
    commentary: x.commentary,
    ai: x.ai,
  }));
}
