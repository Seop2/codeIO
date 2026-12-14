"use server";
// Server Function: https://nextjs.org/docs/app/getting-started/mutating-data
import { z } from "zod";
import { insertSubmission } from "@/lib/submissions";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

const SubmissionSchema = z.object({
  slug: z.string().min(1).max(64),
  language: z.enum(["javascript", "java"]),
  code: z.string().max(50_000),
  verdict: z.enum(["AC", "WA", "TLE", "RE", "CE"]),
  passed: z.number().int().min(0),
  total: z.number().int().min(0),
});
export type SubmissionInput = z.input<typeof SubmissionSchema>;

/** JS 제출 결과 저장. 브라우저 채점이라 조작 가능성이 있다는 점은 기획서에서 받아들인 MVP 한계다. */
export async function saveSubmission(input: SubmissionInput) {
  const parsed = SubmissionSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "INVALID_INPUT" };
  return insertSubmission(parsed.data);
}

export type ProgressMap = Record<string, "attempted" | "solved">;

export async function getMyProgress(): Promise<ProgressMap | null> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!supabase || !user) return null;
  const { data } = await supabase.from("user_progress").select("problem_slug, status");
  return Object.fromEntries((data ?? []).map((r) => [r.problem_slug, r.status])) as ProgressMap;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
}
