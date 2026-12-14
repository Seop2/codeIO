import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** 채점 Worker(workers/judge)와 같은 모양의 요청·응답 */
export type JavaRunRequest = { code: string; inputs: string[]; timeLimitMs: number; sandboxKey: string };
export type JavaRunResponse =
  | { status: "compile-error"; message: string }
  | { status: "ok"; cases: { stdout: string; stderr: string; exitCode: number; ms: number }[] };

type JudgeBinding = { fetch: (req: Request) => Promise<Response> };

/**
 * 실행 경로 선택
 * - 배포 환경: Cloudflare 서비스 바인딩 JUDGE(권장) → 없으면 JUDGE_URL + JUDGE_SECRET
 * - next dev: JUDGE_URL이 있으면 그쪽(wrangler dev로 띄운 채점 Worker), 없으면 로컬 JDK
 */
export async function runJava(req: JavaRunRequest): Promise<JavaRunResponse> {
  const isDev = process.env.NODE_ENV === "development";

  if (!isDev) {
    const binding = await getJudgeBinding();
    if (binding) return callWorker((r) => binding.fetch(r), "https://judge.internal/run", req);
  }
  if (process.env.JUDGE_URL) {
    return callWorker(fetch, new URL("/run", process.env.JUDGE_URL).toString(), req, process.env.JUDGE_SECRET);
  }
  if (isDev) {
    const { runJavaLocally } = await import("./java-local");
    return runJavaLocally(req);
  }
  throw new Error("Java 채점 서버가 설정되지 않았습니다 (JUDGE 바인딩 또는 JUDGE_URL).");
}

async function getJudgeBinding(): Promise<JudgeBinding | undefined> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as { JUDGE?: JudgeBinding }).JUDGE;
  } catch {
    return undefined;
  }
}

async function callWorker(
  doFetch: (r: Request) => Promise<Response>,
  url: string,
  body: JavaRunRequest,
  secret?: string,
): Promise<JavaRunResponse> {
  const res = await doFetch(
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...(secret ? { authorization: `Bearer ${secret}` } : {}) },
      body: JSON.stringify(body),
    }),
  );
  if (!res.ok) throw new Error(`채점 서버 오류 (${res.status})`);
  return res.json();
}
