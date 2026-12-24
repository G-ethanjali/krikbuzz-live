import { signup } from "../../packages/shared";
import { hash } from "@node-rs/argon2";
import { db, redis } from "./store";
try {
  const { email, password, name } = signup.parse({
    name: "Match Admin",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  await db.user.create({
    data: {
      name,
      email,
      hash: await hash(password, {
        algorithm: 2,
        memoryCost: 19456,
        timeCost: 2,
      }),
      admin: true,
    },
  });
  console.log("Created administrator");
} catch {
  console.error(
    "Use an unused email and a password of 8–128 characters. Check database access.",
  );
  process.exitCode = 1;
} finally {
  redis.disconnect();
  await db.$disconnect();
}
