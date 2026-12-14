import type { Language } from "@/lib/judge/types";

export type Difficulty = 1 | 2 | 3;

export type Chapter = {
  slug: string;
  title: string;
  summary: string;
};

/** 클라이언트로 내려가도 되는 문제 정보 (숨김 테스트·정답 코드 제외) */
export type PublicProblem = {
  slug: string;
  chapter: string;
  title: string;
  difficulty: Difficulty;
  /** Markdown 본문 */
  statement: string;
  input: string;
  output: string;
  samples: { input: string; output: string }[];
  hints: string[];
  starter: Record<Language, string>;
  /** 문제당 실행 시간 제한(테스트 1개 기준) */
  timeLimitMs: number;
};

/** 서버 전용: 정답 함수와 숨김 입력 생성기를 함께 가진다. */
export type ProblemDefinition = PublicProblem & {
  /** 정답 풀이(JS). 숨김 테스트의 기대 출력을 만든다. */
  reference: (input: string) => string;
  /** 시드 고정 난수로 숨김 입력을 만든다. 같은 시드면 항상 같은 테스트가 나온다. */
  generate: (rng: Rng) => string[];
};

export type Rng = {
  int: (min: number, max: number) => number;
  pick: <T>(arr: readonly T[]) => T;
  shuffle: <T>(arr: T[]) => T[];
};
