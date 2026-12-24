import { z } from "zod";
export const credentials = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(128),
  })
  .strict();
export const signup = credentials.extend({
  name: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(/^[^\p{Cc}\p{Cf}]+$/u),
});
export const buckets = ["0-5", "6-10", "11+"] as const;
export const prediction = z.strictObject({
  innings: z.number().int().min(1).max(2),
  over: z.number().int().min(1).max(20),
  bucket: z.enum(buckets),
});
export const sequence = z
  .string()
  .regex(/^\d+$/)
  .default("0")
  .transform(Number)
  .pipe(z.number().int().nonnegative());
export function points(r: number, b: string) {
  return [10, 3, 0][
    Math.abs(
      (r <= 5 ? 0 : r <= 10 ? 1 : 2) -
        buckets.indexOf(b as (typeof buckets)[number]),
    )
  ];
}
export type Fan = { name: string; id: string; admin: boolean };
export type Entry = {
  userId: string;
  name: string;
  points: number;
  settled: number;
  correct: number;
};
export type PickRow = z.infer<typeof prediction> & {
  points: number | null;
  total: number | null;
};
export type Message = {
  id: number;
  user: { name: string };
  text: string;
  at: string;
};
