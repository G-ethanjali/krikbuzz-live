import { it, expect } from "vitest";
import { play, fresh, notation, rate } from "../../packages/cricket-engine";
import { sequence, points, signup } from "../../packages/shared";
it("scores extras, strike and free hits", () => {
  const s = fresh(),
    c = s.cards[0];
  for (const e of ["Wd", "Nb", "W", "B", "Lb", "3", "4", "6"] as const)
    play(s, 1, e);
  expect([c.r, c.w, c.b, c.extras, c.a, c.bowl[10].r]).toEqual([
    17, 0, 6, 4, 0, 15,
  ]);
  expect(notation(100)).toBe("16.4");
  expect(rate(150, 100)).toBe("9.00");
});
it("ends on wickets and chase, rolls cycle", () => {
  const s = fresh();
  for (let i = 0; i < 10; i++) play(s, i, "W");
  expect(s.i).toBe(1);
  play(s, 11, "Wd");
  expect(s.result).toContain("won");
  expect(play(s, 12).cycle).toBe(2);
});
it("settles adjacent buckets", () =>
  expect([5, 6, 10, 11].map((n) => points(n, "0-5"))).toEqual([10, 3, 3, 0]));
it("rejects malformed input", () => {
  for (const n of ["-1", "1.2", "Infinity", "9007199254740992", "NaN"])
    expect(sequence.safeParse(n).success).toBe(false);
  expect(
    signup.safeParse({
      name: "A B",
      email: "a@b.in",
      password: "12345678",
      admin: true,
    }).success,
  ).toBe(false);
});
