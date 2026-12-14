import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums, randArray } from "./_helpers";

const MOD = 1_000_000_007;

export const dp: ProblemDefinition[] = [
  {
    slug: "stair-ways",
    chapter: "dp",
    title: "계단 오르는 방법",
    difficulty: 1,
    timeLimitMs: 1000,
    statement: "계단을 한 번에 1칸 또는 2칸씩 오를 수 있습니다. `N`칸짜리 계단의 꼭대기까지 오르는 방법의 수를 `1,000,000,007`로 나눈 나머지를 구하세요.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 1,000,000)이 주어집니다.",
    output: "방법의 수를 1,000,000,007로 나눈 나머지를 출력합니다.",
    samples: [
      { input: "3", output: "3" },
      { input: "5", output: "8" },
    ],
    hints: ["N칸에 도착하기 직전 위치는 N-1칸 또는 N-2칸입니다.", "ways[n] = ways[n-1] + ways[n-2]. 매 단계 나머지를 취해야 수가 넘치지 않습니다."],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const MOD = 1_000_000_007;
  let answer = 0;`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        final long MOD = 1_000_000_007L;
        long answer = 0;`),
    },
    reference: (input) => {
      const n = Number(lines(input)[0]);
      let a = 1, b = 1; // ways[0], ways[1]
      for (let i = 2; i <= n; i++) [a, b] = [b, (a + b) % MOD];
      return String(b);
    },
    generate: () => ["1", "2", "4", "10", "45", "46", "90", "1000", "123456", "1000000"],
  },
  {
    slug: "best-streak",
    chapter: "dp",
    title: "최고의 연속 수익",
    difficulty: 2,
    timeLimitMs: 1500,
    statement: "가게의 날짜별 순이익(음수는 손해) `N`개가 주어집니다. 하루 이상 **연속된** 기간을 골라 순이익의 합이 최대가 되게 할 때, 그 최댓값을 구하세요.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 100,000)이 주어집니다. 둘째 줄에 순이익 `N`개(-10,000 이상 10,000 이하)가 주어집니다.",
    output: "연속 구간 합의 최댓값을 출력합니다.",
    samples: [
      { input: "6\n-2 3 -1 4 -6 2", output: "6" },
      { input: "3\n-5 -1 -3", output: "-1" },
    ],
    hints: ["best[i] = i일에서 끝나는 구간 중 최대 합 이라고 정의해 보세요.", "best[i] = max(a[i], best[i-1] + a[i]). 전체 답은 best의 최댓값입니다(카데인 알고리즘)."],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const a = lines[1].split(" ").map(Number);
  let answer = 0;`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        long answer = 0;`),
    },
    reference: (input) => {
      const a = nums(lines(input)[1]);
      let cur = a[0], best = a[0];
      for (let i = 1; i < a.length; i++) { cur = Math.max(a[i], cur + a[i]); best = Math.max(best, cur); }
      return String(best);
    },
    generate: (rng) =>
      [1, 2, 5, 10, 100, 1000, 100000, 100000, 50000, 7].map((n, i) =>
        `${n}\n${randArray(rng, n, i === 7 ? -10000 : -10000, i === 7 ? -1 : 10000).join(" ")}`,
      ),
  },
];
