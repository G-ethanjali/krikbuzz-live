// Use an isolated schema and Redis namespace for controlled restart tests.
import "dotenv/config";
import WebSocket from "ws";
import { PrismaClient } from "@prisma/client";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
const url = new URL(process.env.DATABASE_URL);
assert.ok(["localhost", "127.0.0.1"].includes(url.hostname));
url.searchParams.set("schema", "qa_" + Date.now());
const origin = "http://127.0.0.1:3078";
const env = {
  ...process.env,
  DATABASE_URL: url.href,
  REDIS_URL: "redis://127.0.0.1:56379/14",
  PORT: "3078",
  ORIGIN: origin,
  ADMIN_EMAIL: "admin@example.org",
  ADMIN_PASSWORD: randomUUID(),
  AI_KEY: "mock",
  AI_MODEL: "test",
  AI_URL: "http://127.0.0.1:3079",
  CHANNEL: "qa" + Date.now(),
};
const mock = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const [system, user] = JSON.parse(body).messages;
  const content = system.content.includes("chat")
    ? "SAFE"
    : JSON.stringify(
        JSON.parse(user.content).map(({ seq, duel, result }) => ({
          seq,
          line: duel + " - " + result + ".",
        })),
      );
  res.end(JSON.stringify({ choices: [{ message: { content } }] }));
}).listen(3079, "127.0.0.1");
function run(...args) {
  return spawn(process.execPath, args, {
    env,
    stdio: "inherit",
    windowsHide: true,
  });
}
const until = async (fn) => {
  for (let i = 0; i < 120; i++) {
    if (await fn()) return;
    await sleep(400);
  }
  throw Error("timeout");
};
let proc, token;
async function start() {
  proc = run("--import", "tsx", "apps/api/index.ts");
  await until(() =>
    fetch(origin + "/api/health")
      .then((r) => r.ok)
      .catch(() => false),
  );
}
async function stop() {
  if (proc && proc.exitCode === null && proc.signalCode === null) {
    const exit = once(proc, "exit");
    proc.kill();
    await exit;
  }
}
async function api(path, body, code = 200) {
  const r = await fetch(
    origin + "/api/" + (path.startsWith("/") ? "matches/demo" + path : path),
    {
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      method: body ? "POST" : "GET",
      body: JSON.stringify(body),
    },
  );
  assert.equal(r.status, code, path);
  return r.json();
}
try {
  assert.equal(
    (
      await once(
        run("node_modules/prisma/build/index.js", "migrate", "deploy"),
        "exit",
      )
    )[0],
    0,
  );
  assert.equal(
    (await once(run("--import", "tsx", "apps/api/admin.ts"), "exit"))[0],
    0,
  );
  await start();
  for (const route of ["overview", "users", "login-events"])
    await api("admin/" + route, undefined, 401);
  token = (
    await api("auth/login", {
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    })
  ).token;
  await api("/simulate", { running: false });
  assert.equal((await api("admin/overview")).uniqueLogins, 1);
  const users = await api("admin/users?role=admin&q=example");
  assert.equal(users.rows[0].loginCount, 1);
  assert.ok(!("hash" in users.rows[0]));
  assert.equal(
    (await api("admin/login-events")).rows[0].userId,
    users.rows[0].id,
  );
  await api("admin/users?page=0", undefined, 400);
  if (process.env.ADMIN_BROWSER) {
    const { chromium } = await import("@playwright/test");
    const browser = await chromium.launch({ channel: "msedge" });
    try {
      const page = await browser.newPage();
      await page.addInitScript(
        (session) => (sessionStorage.session = JSON.stringify(session)),
        { token, user: users.rows[0] },
      );
      await page.goto(origin + "/admin");
      await page.getByText(env.ADMIN_EMAIL).waitFor();
      await page.screenshot({ path: "test-results/operations.png" });
      await page.getByText("View login activity").click();
      await page.getByText("success", { exact: true }).waitFor();
      await page.setViewportSize({ width: 320, height: 760 });
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= 320),
      );
      console.log("Admin browser passed");
    } finally {
      await browser.close();
    }
  }
  const seq = (await api("matches"))[0].seq;
  const viewers = Array.from(
    { length: 2 },
    () => new WebSocket("ws://127.0.0.1:3078/ws?matchId=demo&since=" + seq),
  );
  try {
    await Promise.all(viewers.map((ws) => once(ws, "open")));
    const messages = viewers.map((ws) =>
      once(ws, "message", { signal: AbortSignal.timeout(5000) }),
    );
    await api("/chat", { text: "<b>literal</b>" });
    for (const [raw] of await Promise.all(messages))
      assert.equal(JSON.parse(raw).message.text, "<b>literal</b>");
  } finally {
    viewers.forEach((ws) => ws.terminate());
  }
  await stop();
  await start();
  assert.equal((await api("matches"))[0].seq, seq);
  assert.equal((await api("/chat"))[0].text, "<b>literal</b>");
  await api("/simulate", {});
  await until(async () => (await api("matches"))[0].seq > 0);
  await api("/predictions", { innings: 1, over: 1, bucket: "0-5" }, 409);
  await api("/predictions", { innings: 1, over: 2, bucket: "6-10" });
  await until(async () => (await api("/leaderboard")).length === 1);
  const [row] = await api("/predictions");
  assert.equal(row.points, row.total >= 6 && row.total <= 10 ? 10 : 3);
  assert.equal((await api("/leaderboard"))[0].settled, 1);
  assert.ok((await api("/balls?since=0")).balls[0].ai);
  if (process.env.EXTENDED_QA) {
    const db = new PrismaClient({ datasourceUrl: url.href });
    try {
      assert.equal(
        await db.adminAudit.count({ where: { adminId: users.rows[0].id } }),
        2,
      );
      // The mock provider never charges this isolated schema's quota.
      const reserve = async (kind) => {
        const [row] =
          await db.$queryRaw`SELECT reserve_gemini(${kind}, 90, false) AS id`;
        return row.id;
      };
      assert.ok(await reserve("commentary"));
      assert.equal(await reserve("commentary"), null);
      const burst = await Promise.all(
        Array.from({ length: 16 }, () => reserve("chat")),
      );
      assert.equal(burst.filter(Boolean).length, 13);
      assert.equal(await reserve("question"), null);
      const before = (
        await db.match.findUniqueOrThrow({ where: { id: "demo" } })
      ).seq;
      await sleep(61000);
      const rows = await db.ball.findMany({
        where: { seq: { gt: before } },
        orderBy: { seq: "asc" },
      });
      const gaps = rows.slice(1).map((b, i) => +b.at - Number(rows[i].at));
      console.log(
        "Independence",
        before,
        rows.length,
        rows[0].at,
        rows.at(-1).at,
        Math.max(...gaps),
      );
      assert.ok(rows.length >= 20 && Math.max(...gaps) <= 3000);
      await api("/simulate", { running: false });
      const last = (await api("matches"))[0].seq;
      await db.ball.createMany({
        data: Array.from({ length: 1050 }, (_, i) => ({
          matchId: "demo",
          cycle: 1,
          seq: last + i + 1,
          data: { seq: last + i + 1 },
          commentary: "fixture",
        })),
      });
      await db.match.update({
        where: { id: "demo" },
        data: { seq: last + 1050 },
      });
      const { balls } = await api("/balls?since=" + last);
      assert.equal(balls.length, 1050);
      balls.forEach((b, i) => assert.equal(b.seq, last + i + 1));
      console.log("1050 HTTP deliveries ordered");
      const ws = new WebSocket(
        "ws://127.0.0.1:3078/ws?matchId=demo&since=" + last,
      );
      let cursor = last;
      try {
        ws.on("message", (raw) => {
          const ball = JSON.parse(raw);
          if (ball.type === "ball") assert.equal(ball.seq, ++cursor);
        });
        await until(() => cursor === last + 1050);
        console.log("1050 socket deliveries ordered");
      } finally {
        ws.terminate();
      }
    } finally {
      await db.$disconnect();
    }
  }
  console.log(
    "Restart, admin, chat, mock provider, lock and settlement passed",
  );
} finally {
  await stop();
  mock.close();
}
