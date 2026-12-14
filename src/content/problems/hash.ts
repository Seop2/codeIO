import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums, randArray } from "./_helpers";

const WORDS = ["apple", "banana", "cherry", "grape", "kiwi", "lemon", "mango", "melon", "peach", "plum"];

export const hash: ProblemDefinition[] = [
  {
    slug: "pair-sum",
    chapter: "hash",
    title: "두 카드의 합",
    difficulty: 1,
    timeLimitMs: 1500,
    statement:
      "숫자가 적힌 카드 `N`장이 있습니다. 서로 다른 두 장을 골라 적힌 수의 합이 정확히 `K`가 되게 할 수 있는지 판단하세요. 같은 수가 적힌 카드가 여러 장 있을 수 있습니다.",
    input: "첫 줄에 `N`(2 ≤ N ≤ 100,000)과 `K`(-2,000,000,000 ≤ K ≤ 2,000,000,000)가 주어집니다. 둘째 줄에 카드에 적힌 정수 `N`개(절댓값 1,000,000,000 이하)가 주어집니다.",
    output: "가능하면 `YES`, 불가능하면 `NO`를 출력합니다.",
    samples: [
      { input: "5 9\n2 7 11 15 1", output: "YES" },
      { input: "3 10\n5 1 2", output: "NO" },
    ],
    hints: ["이중 반복문은 N이 10만일 때 50억 번을 비교합니다. 너무 느려요.", "지금까지 본 수를 Set에 넣어 두고, K - x 가 이미 있는지 확인해 보세요."],
    starter: {
      javascript: jsStarter(`  const [n, k] = lines[0].split(" ").map(Number);
  const cards = lines[1].split(" ").map(Number);
  let answer = "NO";`),
      java: javaStarter(`        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        long[] cards = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) cards[i] = Long.parseLong(st.nextToken());
        String answer = "NO";`),
    },
    reference: (input) => {
      const ls = lines(input);
      const [, k] = nums(ls[0]);
      const seen = new Set<number>();
      for (const x of nums(ls[1])) {
        if (seen.has(k - x)) return "YES";
        seen.add(x);
      }
      return "NO";
    },
    generate: (rng) =>
      [2, 2, 3, 10, 100, 1000, 100000, 20000, 50, 5].map((n, i) => {
        const a = randArray(rng, n, -1_000_000_000, 1_000_000_000);
        const k = i % 2 === 0 ? a[rng.int(0, n - 1)] + a[rng.int(0, n - 1)] : rng.int(-2_000_000_000, 2_000_000_000);
        return `${n} ${k}\n${a.join(" ")}`;
      }),
  },
  {
    slug: "top-word",
    chapter: "hash",
    title: "가장 많이 나온 단어",
    difficulty: 2,
    timeLimitMs: 1500,
    statement: "`N`개의 단어가 주어집니다. 가장 많이 등장한 단어와 그 횟수를 출력하세요. 횟수가 같은 단어가 여럿이면 사전순으로 가장 앞선 단어를 출력합니다.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 100,000)이 주어집니다. 둘째 줄부터 `N`개의 줄에 영어 소문자 단어가 하나씩 주어집니다.",
    output: "단어와 횟수를 공백으로 구분해 출력합니다.",
    samples: [
      { input: "6\nkiwi\napple\nkiwi\nbanana\napple\nkiwi", output: "kiwi 3" },
      { input: "2\nplum\napple", output: "apple 1" },
    ],
    hints: ["Map<단어, 횟수>로 개수를 셉니다.", "동률 처리: 횟수가 더 크거나, 같으면서 사전순으로 앞서면 정답을 갱신하세요."],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const words = lines.slice(1, 1 + n);
  let answer = "";`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        Map<String, Integer> count = new HashMap<>();
        String answer = "";`),
    },
    reference: (input) => {
      const ls = lines(input);
      const n = Number(ls[0]);
      const m = new Map<string, number>();
      for (let i = 1; i <= n; i++) m.set(ls[i].trim(), (m.get(ls[i].trim()) ?? 0) + 1);
      let best = "", cnt = 0;
      for (const [w, c] of m) if (c > cnt || (c === cnt && w < best)) { best = w; cnt = c; }
      return `${best} ${cnt}`;
    },
    generate: (rng) =>
      [1, 2, 3, 10, 100, 1000, 100000, 7, 20, 500].map((n) => `${n}\n${Array.from({ length: n }, () => rng.pick(WORDS)).join("\n")}`),
  },
];
