// 채점 관련 공용 타입. 클라이언트·서버·Java 채점 Worker가 같은 모양을 쓴다.
export type Language = "javascript" | "java";

/** AC 정답, WA 오답, TLE 시간 초과, RE 런타임 에러, CE 컴파일 에러 */
export type Verdict = "AC" | "WA" | "TLE" | "RE" | "CE";

export type TestCase = { input: string; expected: string };

export type CaseResult = {
  pass: boolean;
  /** 예제 실행일 때만 채운다. 숨김 테스트의 실제 출력은 보여주지 않는다. */
  actual?: string;
  error?: string;
  timedOut?: boolean;
  ms?: number;
};

export type JudgeResult = {
  verdict: Verdict;
  passed: number;
  total: number;
  cases: CaseResult[];
  /** console.log, System.err 등 사용자가 디버깅에 쓰는 출력 */
  logs?: string;
  compileError?: string;
};

export const VERDICT_LABEL: Record<Verdict, string> = {
  AC: "정답",
  WA: "오답",
  TLE: "시간 초과",
  RE: "런타임 에러",
  CE: "컴파일 에러",
};

/** 출력 비교: 줄 끝 공백과 마지막 빈 줄은 무시한다. */
export function normalizeOutput(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trimEnd();
}

export function summarize(cases: CaseResult[], total = cases.length): Pick<JudgeResult, "verdict" | "passed" | "total"> {
  const passed = cases.filter((c) => c.pass).length;
  let verdict: Verdict = "AC";
  if (passed !== total) {
    if (cases.some((c) => c.timedOut)) verdict = "TLE";
    else if (cases.some((c) => c.error)) verdict = "RE";
    else verdict = "WA";
  }
  return { verdict, passed, total };
}
