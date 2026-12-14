import "server-only";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import type { Language, Verdict } from "@/lib/judge/types";

export type SubmissionRow = {
  slug: string;
  language: Language;
  code: string;
  verdict: Verdict;
  passed: number;
  total: number;
};

/** 서버 전용 저장 함수. Server Action으로 노출하지 않는다(입력 검증은 호출하는 쪽에서). */
export async function insertSubmission(data: SubmissionRow) {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!supabase || !user) return { ok: false as const, error: "UNAUTHORIZED" };
  const { error } = await supabase.from("submissions").insert({
    user_id: user.id,
    problem_slug: data.slug,
    language: data.language,
    code: data.code,
    verdict: data.verdict,
    passed_count: data.passed,
    total_count: data.total,
  });
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

