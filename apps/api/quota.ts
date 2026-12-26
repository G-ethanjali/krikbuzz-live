import { db } from "./store";

export const daily = { commentary: 340, chat: 90, question: 60 };
export type Purpose = keyof typeof daily;

// PostgreSQL serializes the check and insert. Failed provider calls still count.
export async function reserve(kind: Purpose, partial = false) {
  const [attempt] = await db.$queryRaw<
    { id: number | null }[]
  >`SELECT reserve_gemini(${kind}, ${daily[kind]}::integer, ${partial}) AS id`;
  return attempt.id;
}
