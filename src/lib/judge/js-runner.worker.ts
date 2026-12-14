/// <reference lib="webworker" />
// 사용자 JS 코드를 메인 스레드와 분리된 Worker에서 실행한다.
// 무한 루프가 있어도 화면은 멈추지 않고, 메인 스레드가 worker.terminate()로 강제 종료한다.
// https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers
import { normalizeOutput, type TestCase } from "./types";

type Request = { code: string; tests: TestCase[]; reveal: boolean };

export type WorkerMessage =
  | { type: "ready" }
  | { type: "case"; index: number; pass: boolean; actual?: string; error?: string; ms: number }
  | { type: "compile-error"; error: string }
  | { type: "done"; logs: string };

const MAX_LOG = 10_000;
let logs = "";
const capture = (...args: unknown[]) => {
  if (logs.length > MAX_LOG) return;
  logs += args.map((a) => (typeof a === "string" ? a : safeStringify(a))).join(" ") + "\n";
};
function safeStringify(v: unknown) {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}
console.log = capture;
console.info = capture;
console.warn = capture;
console.error = capture;

const post = (m: WorkerMessage) => self.postMessage(m);

self.onmessage = (e: MessageEvent<Request>) => {
  const { code, tests, reveal } = e.data;
  let solution: (input: string) => unknown;
  try {
    solution = new Function(`"use strict";\n${code}\n;return typeof solution === "function" ? solution : undefined;`)();
    if (typeof solution !== "function") throw new Error("solution(input) 함수를 찾을 수 없습니다.");
  } catch (err) {
    post({ type: "compile-error", error: String(err) });
    return;
  }

  tests.forEach((t, index) => {
    post({ type: "ready" }); // 메인 스레드가 테스트마다 타이머를 다시 건다
    const start = performance.now();
    try {
      const actual = normalizeOutput(String(solution(t.input)));
      const pass = actual === normalizeOutput(t.expected);
      post({ type: "case", index, pass, actual: reveal ? actual : undefined, ms: performance.now() - start });
    } catch (err) {
      post({ type: "case", index, pass: false, error: String(err), ms: performance.now() - start });
    }
  });
  post({ type: "done", logs });
};
