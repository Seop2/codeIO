import "server-only";
import { arrays } from "@/content/problems/arrays";
import { strings } from "@/content/problems/strings";
import { hash } from "@/content/problems/hash";
import { stackQueue } from "@/content/problems/stack-queue";
import { sorting } from "@/content/problems/sorting";
import { binarySearch } from "@/content/problems/binary-search";
import { graph } from "@/content/problems/graph";
import { dp } from "@/content/problems/dp";
import type { TestCase } from "@/lib/judge/types";
import { createRng, hashSeed } from "./rng";
import type { ProblemDefinition, PublicProblem } from "./types";

const ALL: ProblemDefinition[] = [...arrays, ...strings, ...hash, ...stackQueue, ...sorting, ...binarySearch, ...graph, ...dp];
const BY_SLUG = new Map(ALL.map((p) => [p.slug, p]));

/** 클라이언트로 보내도 안전한 필드만 남긴다. */
export function toPublic(p: ProblemDefinition): PublicProblem {
  return {
    slug: p.slug, chapter: p.chapter, title: p.title, difficulty: p.difficulty, statement: p.statement,
    input: p.input, output: p.output, samples: p.samples, hints: p.hints, starter: p.starter, timeLimitMs: p.timeLimitMs,
  };
}

export const listProblems = (chapter?: string): PublicProblem[] =>
  ALL.filter((p) => !chapter || p.chapter === chapter).map(toPublic);

export const getProblem = (slug: string) => BY_SLUG.get(slug);

export const getPublicProblem = (slug: string) => {
  const p = BY_SLUG.get(slug);
  return p ? toPublic(p) : undefined;
};

const cache = new Map<string, TestCase[]>();

/** 예제 + 시드 고정 숨김 테스트. 정답 코드로 기대 출력을 만들기 때문에 테스트를 손으로 쓸 필요가 없다. */
export function getHiddenTests(slug: string): TestCase[] | undefined {
  const p = BY_SLUG.get(slug);
  if (!p) return undefined;
  const hit = cache.get(slug);
  if (hit) return hit;
  const rng = createRng(hashSeed(slug));
  const tests: TestCase[] = [
    ...p.samples.map((s) => ({ input: s.input, expected: s.output })),
    ...p.generate(rng).map((input) => ({ input, expected: p.reference(input) })),
  ];
  cache.set(slug, tests);
  return tests;
}

export const getSampleTests = (slug: string): TestCase[] | undefined =>
  BY_SLUG.get(slug)?.samples.map((s) => ({ input: s.input, expected: s.output }));
