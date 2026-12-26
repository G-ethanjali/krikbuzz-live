import type { FastifyInstance, FastifyRequest } from "fastify";
import * as argon from "@node-rs/argon2";
import { credentials, signup } from "../../packages/shared";
import { db } from "./store";
export function fail(statusCode: number, message: string): never {
  throw Object.assign(new Error(message), { statusCode });
}
export async function fan(req: FastifyRequest) {
  const token = await req
    .jwtVerify<{ sub: string }>()
    .catch(() => fail(401, "Sign in again"));
  return (
    (await db.user.findUnique({
      where: { id: token.sub },
      select: { id: true, name: true, admin: true },
    })) ?? fail(401, "Sign in again")
  );
}
export function auth(app: FastifyInstance) {
  for (const create of [true, false])
    app.post(
      "/api/auth/" + (create ? "signup" : "login"),
      { config: { rateLimit: { max: 12, timeWindow: 60000 } } },
      async (req) => {
        const { email, password } = (create ? signup : credentials).parse(
          req.body,
        );
        let row;
        if (create) {
          const { name } = signup.parse(req.body);
          const hash = await argon.hash(password, {
            algorithm: 2,
            memoryCost: 19456,
            timeCost: 2,
          });
          row = await db.user
            .create({ data: { email, name, hash } })
            .catch((e) => {
              if (e.code === "P2002") fail(409, "Email already registered");
              throw e;
            });
        } else {
          row = await db.user.findUnique({ where: { email } });
          if (!row || !(await argon.verify(row.hash, password)))
            return fail(401, "Invalid credentials");
          await db.user.update({
            where: { id: row.id },
            data: {
              lastLogin: new Date(),
              loginCount: { increment: 1 },
              events: { create: {} },
            },
          });
        }
        const { id, name, admin } = row;
        return { token: app.jwt.sign({ sub: id }), user: { id, name, admin } };
      },
    );
}
