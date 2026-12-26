import { usage, providerStatus } from "./ai";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { fan, fail } from "./auth";
import { db, redis, match, state } from "./store";
import { connected } from "./socket";

export async function owner(req: FastifyRequest) {
  const user = await fan(req);
  if (!user.admin) fail(403, "Admin only");
  return user.id;
}
const paging = z.strictObject({
  page: z
    .string()
    .regex(/^[1-9]\d{0,5}$/)
    .default("1")
    .transform(Number),
});
const fields = {
  id: true,
  name: true,
  email: true,
  admin: true,
  registered: true,
  lastLogin: true,
  loginCount: true,
};
export function dashboard(app: FastifyInstance) {
  app.register(
    async (scope) => {
      scope.addHook("preHandler", async (req, res) => {
        res.header("Cache-Control", "private, no-store");
        await owner(req);
      });
      scope.get("/overview", async (req) => {
        z.strictObject({}).parse(req.query);
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const [
          users,
          registrations,
          uniqueLogins,
          logins,
          predictions,
          messages,
          m,
          cache,
        ] = await Promise.all([
          db.user.count(),
          db.user.count({ where: { registered: { gte: today } } }),
          db.$queryRaw<
            { n: number }[]
          >`SELECT count(distinct "userId")::int n FROM "LoginEvent" WHERE at >= ${today}`,
          db.loginEvent.count(),
          db.pick.count(),
          db.chat.count(),
          match(),
          redis.ping().catch(() => "offline"),
        ]);
        return {
          users,
          registrations,
          uniqueLogins: uniqueLogins[0].n,
          logins,
          predictions,
          messages,
          cycle: state(m).cycle,
          sequence: m.seq,
          simulator: !m.running
            ? "paused"
            : Date.now() - Number(m.due) > 5000
              ? "overdue"
              : "running",
          database: "online",
          redis: cache,
          ai: providerStatus(),
          ...usage,
          queued: await db.ball.count({ where: { commentary: null } }),
          connections: connected(),
        };
      });
      scope.get("/users", async (req) => {
        const { page, q, role } = paging
          .extend({
            q: z.string().trim().max(100).default(""),
            role: z.enum(["all", "fan", "admin"]).default("all"),
          })
          .parse(req.query);
        const search = {
          contains: q.replace(/[\\%_]/g, "\\$&"),
          mode: "insensitive" as const,
        };
        const rows = await db.user.findMany({
          where: {
            admin: role === "all" ? undefined : role === "admin",
            OR: [{ name: search }, { email: search }],
          },
          select: fields,
          orderBy: [
            { registered: { sort: "desc", nulls: "last" } },
            { id: "desc" },
          ],
          skip: (page - 1) * 20,
          take: 21,
        });
        return { rows: rows.slice(0, 20), more: rows.length > 20 };
      });
      scope.get("/login-events", async (req) => {
        const { page } = paging.parse(req.query);
        const rows = await db.loginEvent.findMany({
          include: { user: { select: { name: true, email: true } } },
          orderBy: { id: "desc" },
          skip: (page - 1) * 20,
          take: 21,
        });
        return { rows: rows.slice(0, 20), more: rows.length > 20 };
      });
    },
    { prefix: "/api/admin" },
  );
}
