// 메인 스레드 쪽 JS 채점기. 테스트마다 시간 제한 타이머를 걸고, 넘으면 Worker를 통째로 종료한다.
import type { WorkerMessage } from "./js-runner.worker";
import { summarize, type CaseResult, type JudgeResult, type TestCase } from "./types";

export function judgeJavaScript(
  code: string,
  tests: TestCase[],
  { timeLimitMs, reveal }: { timeLimitMs: number; reveal: boolean },
): Promise<JudgeResult> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./js-runner.worker.ts", import.meta.url), { type: "module" });
    const cases: CaseResult[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (r: JudgeResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(r);
    };

    // 첫 테스트 전 Worker 기동·컴파일 시간을 넉넉히 준다.
    const arm = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        cases.push({ pass: false, timedOut: true });
        finish({ ...summarize(cases, tests.length), cases });
      }, ms);
    };
    arm(timeLimitMs + 3000);

    worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      switch (data.type) {
        case "ready":
          arm(timeLimitMs);
          break;
        case "case": {
          const { pass, actual, error, ms } = data;
          const timedOut = ms > timeLimitMs;
          cases.push({ pass: pass && !timedOut, actual, error, ms, timedOut: timedOut || undefined });
          break;
        }
        case "compile-error":
          finish({ verdict: "CE", passed: 0, total: tests.length, cases: [], compileError: data.error });
          break;
        case "done":
          finish({ ...summarize(cases, tests.length), cases, logs: data.logs });
          break;
      }
    };
    worker.onerror = (e) => {
      e.preventDefault();
      finish({ verdict: "RE", passed: 0, total: tests.length, cases, logs: e.message });
    };
    worker.postMessage({ code, tests, reveal });
  });
}
