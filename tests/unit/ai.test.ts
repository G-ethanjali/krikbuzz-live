import { it, expect, vi, afterAll } from "vitest";
import { fresh, play } from "../../packages/cricket-engine";
vi.mock("../../apps/api/store", () => ({ db: {}, publish: vi.fn() }));
vi.mock("../../apps/api/quota", () => ({ reserve: vi.fn(async () => 1) }));
vi.stubEnv("AI_KEY", "test");
vi.stubEnv("AI_MODEL", "gemini-test");
vi.stubEnv("AI_URL", "https://example.invalid");
const { moderate, answer } = await import("../../apps/api/ai");
afterAll(() => vi.unstubAllGlobals());
function reply(content: string) {
  vi.stubGlobal("fetch", async () =>
    Response.json({ choices: [{ message: { content } }] }),
  );
}
it("never accepts arbitrary model statistics", async () => {
  const s = fresh();
  play(s, 1, "4");
  reply("scorer");
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    );
    expect(init.redirect).toBe("error");
    return Response.json({ choices: [{ message: { content: "scorer" } }] });
  });
  expect(await answer(s, "leading player")).toContain("4 runs");
  reply("999 runs");
  expect(await answer(s, "leading player")).not.toContain("999");
});
it("requires an explicit moderation verdict", async () => {
  reply("unknown");
  await expect(moderate("hello")).rejects.toMatchObject({ statusCode: 503 });
  reply("BLOCK");
  await expect(moderate("hello")).rejects.toMatchObject({ statusCode: 422 });
  reply("SAFE");
  await expect(moderate("hello")).resolves.toBeUndefined();
});
