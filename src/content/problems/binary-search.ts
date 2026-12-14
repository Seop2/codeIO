import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums, randArray } from "./_helpers";

export const binarySearch: ProblemDefinition[] = [
  {
    slug: "find-locker",
    chapter: "binary-search",
    title: "사물함 번호 찾기",
    difficulty: 1,
    timeLimitMs: 1500,
    statement: "오름차순으로 정렬된 서로 다른 사물함 번호 `N`개가 있습니다. `Q`개의 번호가 주어질 때, 각 번호가 몇 번째 사물함인지(0부터 시작하는 위치) 구하세요. 없는 번호라면 `-1`입니다.",
    input: "첫 줄에 `N`과 `Q`(1 ≤ N, Q ≤ 100,000)가 주어집니다. 둘째 줄에 정렬된 사물함 번호 `N`개, 셋째 줄에 찾을 번호 `Q`개가 주어집니다. 모든 번호는 1 이상 1,000,000,000 이하입니다.",
    output: "각 질문의 답을 공백으로 구분해 한 줄에 출력합니다.",
    samples: [{ input: "5 3\n2 4 7 10 15\n7 3 15", output: "2 -1 4" }],
    hints: ["정렬되어 있으니 가운데를 보고 절반씩 버릴 수 있습니다.", "lo, hi를 두고 while (lo <= hi) 안에서 mid를 비교하는 표준 패턴을 써 보세요."],
    starter: {
      javascript: jsStarter(`  const [n, q] = lines[0].split(" ").map(Number);
  const lockers = lines[1].split(" ").map(Number);
  const queries = lines[2].split(" ").map(Number);
  const out = [];
  const answer = out.join(" ");`),
      java: javaStarter(`        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int q = Integer.parseInt(st.nextToken());
        int[] lockers = new int[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) lockers[i] = Integer.parseInt(st.nextToken());
        StringBuilder sb = new StringBuilder();
        String answer = sb.toString().trim();`),
    },
    reference: (input) => {
      const ls = lines(input);
      const a = nums(ls[1]);
      return nums(ls[2]).map((x) => {
        let lo = 0, hi = a.length - 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] === x) return mid;
          if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      }).join(" ");
    },
    generate: (rng) =>
      [[1, 1], [2, 3], [10, 10], [100, 100], [1000, 1000], [100000, 100000], [5, 1000], [20000, 5], [3, 3], [7, 20]].map(([n, q]) => {
        const set = new Set<number>();
        while (set.size < n) set.add(rng.int(1, n <= 10 ? 30 : 1_000_000_000));
        const a = [...set].sort((x, y) => x - y);
        const qs = Array.from({ length: q }, () => (rng.int(0, 1) ? rng.pick(a) : rng.int(1, 1_000_000_000)));
        return `${n} ${q}\n${a.join(" ")}\n${qs.join(" ")}`;
      }),
  },
  {
    slug: "delivery-truck",
    chapter: "binary-search",
    title: "택배 트럭 적재량",
    difficulty: 3,
    timeLimitMs: 1500,
    statement:
      "택배 `N`개를 정해진 순서대로 `D`일 동안 모두 배송해야 합니다. 트럭은 하루에 한 번 출발하며, 순서대로 이어진 택배들을 무게 합이 적재량을 넘지 않게 싣습니다. 택배를 나누거나 순서를 바꿀 수는 없습니다.\n\n`D`일 안에 모두 배송할 수 있는 트럭 적재량의 최솟값을 구하세요.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 100,000)과 `D`(1 ≤ D ≤ N)가 주어집니다. 둘째 줄에 택배 무게 `N`개(1 이상 10,000 이하)가 순서대로 주어집니다.",
    output: "최소 적재량을 출력합니다.",
    samples: [{ input: "6 3\n3 2 2 4 1 4", output: "6" }],
    hints: [
      "적재량 C가 주어졌을 때 며칠이 걸리는지는 앞에서부터 욕심껏 실으면 O(N)에 알 수 있습니다.",
      "C가 커질수록 걸리는 날은 줄어듭니다. 이 단조성을 이용해 '답'을 이분 탐색하세요(파라메트릭 서치).",
      "탐색 범위는 max(무게) 이상, sum(무게) 이하입니다.",
    ],
    starter: {
      javascript: jsStarter(`  const [n, d] = lines[0].split(" ").map(Number);
  const w = lines[1].split(" ").map(Number);
  let answer = 0;`),
      java: javaStarter(`        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int d = Integer.parseInt(st.nextToken());
        int[] w = new int[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) w[i] = Integer.parseInt(st.nextToken());
        long answer = 0;`),
    },
    reference: (input) => {
      const ls = lines(input);
      const [, d] = nums(ls[0]);
      const w = nums(ls[1]);
      const days = (c: number) => {
        let cnt = 1, cur = 0;
        for (const x of w) { if (cur + x > c) { cnt++; cur = 0; } cur += x; }
        return cnt;
      };
      let lo = Math.max(...w), hi = w.reduce((a, b) => a + b, 0);
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (days(mid) <= d) hi = mid; else lo = mid + 1;
      }
      return String(lo);
    },
    generate: (rng) =>
      [[1, 1], [5, 5], [5, 1], [10, 3], [100, 7], [1000, 10], [100000, 1], [100000, 100000], [100000, 37], [50000, 500]].map(
        ([n, d]) => `${n} ${d}\n${randArray(rng, n, 1, 10000).join(" ")}`,
      ),
  },
];
