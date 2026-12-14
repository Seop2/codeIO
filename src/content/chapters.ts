import type { Chapter } from "@/lib/content/types";

/** 트랙: 코딩테스트 입문~중급. 순서가 곧 학습 순서다. */
export const TRACK = {
  slug: "coding-test-basics",
  title: "코딩테스트 입문~중급",
  description: "배열부터 DP 입문까지, 개념을 읽고 바로 문제로 확인하는 8개 챕터",
};

export const CHAPTERS: Chapter[] = [
  { slug: "arrays", title: "배열과 누적 합", summary: "한 번 순회로 끝내기, 구간 합을 O(1)로 답하기" },
  { slug: "strings", title: "문자열", summary: "split·join, 연속 구간 묶기" },
  { slug: "hash", title: "해시(Map·Set)", summary: "O(1) 조회로 이중 반복문 없애기" },
  { slug: "stack-queue", title: "스택과 큐", summary: "괄호 검사, 단조 스택" },
  { slug: "sorting", title: "정렬", summary: "비교 함수, 정렬 후 한 번 훑기" },
  { slug: "binary-search", title: "이분 탐색", summary: "값 찾기와 답을 탐색하는 파라메트릭 서치" },
  { slug: "bfs-dfs", title: "BFS와 DFS", summary: "격자 탐색, 최단 거리" },
  { slug: "dp", title: "DP 입문", summary: "점화식 세우기, 카데인 알고리즘" },
];

export const getChapter = (slug: string) => CHAPTERS.find((c) => c.slug === slug);
