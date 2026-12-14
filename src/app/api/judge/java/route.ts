// Java 실행·채점. 컨테이너(Cloudflare Sandbox)에서 실행하고, 판정은 여기서 만든다.
import { z } from "zod";
import { insertSubmission } from "@/lib/submissions";
import { getHiddenTests, getProblem, getSampleTests } from "@/lib/content/problems";
import { judgeJava } from "@/lib/judge/java-judge";
import { isJavaJudgeEnabled, isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

const Body = z.object({
  slug: z.string().min(1).max(64),
  code: z.string().min(1).max(50_000),
  mode: z.enum(["run", "submit"]),
});

export async function POST(req: Request) {
  if (!isJavaJudgeEnabled) return Response.json({ error: "Java 채점 서버는 준비 중이에요." }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "INVALID_INPUT" }, { status: 400 });
  const { slug, code, mode } = parsed.data;

  const problem = getProblem(slug);
  if (!problem) return Response.json({ error: "NOT_FOUND" }, { status: 404 });

  // 컨테이너 비용이 드는 작업이라 로그인 사용자만 허용한다(Supabase 미설정 로컬 개발은 예외).
  const user = await getCurrentUser();
  if (isSupabaseConfigured && !user) {
    return Response.json({ error: "Java 실행은 로그인 후 사용할 수 있어요." }, { status: 401 });
  }

  const tests = mode === "run" ? getSampleTests(slug)! : getHiddenTests(slug)!;
  const sandboxKey = user ? `u-${user.id.replaceAll("-", "").slice(0, 32)}` : "local-dev";

  try {
    const result = await judgeJava(code, tests, { timeLimitMs: problem.timeLimitMs, reveal: mode === "run", sandboxKey });
    let saved = false;
    if (mode === "submit" && user) {
      const r = await insertSubmission({
        slug, language: "java", code, verdict: result.verdict, passed: result.passed, total: result.total,
      });
      saved = r.ok;
    }
    return Response.json({ result, saved });
  } catch (e) {
    console.error("java judge failed", e);
    return Response.json({ error: "채점 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }, { status: 502 });
  }
}
