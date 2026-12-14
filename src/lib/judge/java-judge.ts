import "server-only";
import { runJava } from "./java-executor";
import { normalizeOutput, summarize, type CaseResult, type JudgeResult, type TestCase } from "./types";

const JVM_STARTUP_MS = 1000;

/** 컨테이너 실행 결과를 기대 출력과 비교해 판정을 만든다. 기대 출력은 서버 밖으로 나가지 않는다. */
export async function judgeJava(
  code: string,
  tests: TestCase[],
  { timeLimitMs, reveal, sandboxKey }: { timeLimitMs: number; reveal: boolean; sandboxKey: string },
): Promise<JudgeResult> {
  const res = await runJava({ code, inputs: tests.map((t) => t.input), timeLimitMs, sandboxKey });
  if (res.status === "compile-error") {
    return { verdict: "CE", passed: 0, total: tests.length, cases: [], compileError: res.message.slice(0, 4000) };
  }

  const cases: CaseResult[] = res.cases.map((c, i) => {
    // 137 = SIGKILL(timeout -s KILL), 실행 시간에서 JVM 기동 시간을 빼고 비교한다.
    const timedOut = c.exitCode === 137 || c.exitCode === 124 || c.ms - JVM_STARTUP_MS > timeLimitMs;
    if (timedOut) return { pass: false, timedOut: true, ms: c.ms };
    if (c.exitCode !== 0) return { pass: false, error: firstLine(c.stderr) || `exit code ${c.exitCode}`, ms: c.ms };
    const actual = normalizeOutput(c.stdout);
    return { pass: actual === normalizeOutput(tests[i].expected), actual: reveal ? actual : undefined, ms: c.ms };
  });

  const logs = reveal ? res.cases.map((c) => c.stderr).filter(Boolean).join("\n").slice(0, 10_000) : undefined;
  return { ...summarize(cases, tests.length), cases, logs };
}

const firstLine = (s: string) => s.split("\n").find((l) => l.trim())?.trim();
