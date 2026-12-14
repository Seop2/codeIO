import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums, randArray } from "./_helpers";

export const arrays: ProblemDefinition[] = [
  {
    slug: "temperature-gap",
    chapter: "arrays",
    title: "일교차 구하기",
    difficulty: 1,
    timeLimitMs: 1000,
    statement:
      "한 도시에서 하루 동안 기온을 `N`번 측정했습니다. 측정값 중 가장 높은 기온과 가장 낮은 기온의 차이(일교차)를 구하세요.",
    input: "첫 줄에 측정 횟수 `N`(1 ≤ N ≤ 100,000)이 주어집니다. 둘째 줄에 기온 `N`개가 공백으로 구분되어 주어집니다. 각 기온은 -100 이상 100 이하의 정수입니다.",
    output: "일교차를 정수로 출력합니다.",
    samples: [
      { input: "5\n3 -2 7 0 4", output: "9" },
      { input: "1\n15", output: "0" },
    ],
    hints: [
      "배열을 한 번만 돌면서 최댓값과 최솟값을 동시에 갱신할 수 있어요.",
      "초깃값은 첫 번째 원소로 두면 음수 기온도 안전하게 처리됩니다.",
    ],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const temps = lines[1].split(" ").map(Number);
  let answer = 0;`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] temps = new int[n];
        for (int i = 0; i < n; i++) temps[i] = Integer.parseInt(st.nextToken());
        int answer = 0;`),
    },
    reference: (input) => {
      const a = nums(lines(input)[1]);
      let max = a[0], min = a[0];
      for (const x of a) { if (x > max) max = x; if (x < min) min = x; }
      return String(max - min);
    },
    generate: (rng) =>
      [1, 2, 10, 100, 1000, 50000, 100000, 7, 3, 500].map((n) => `${n}\n${randArray(rng, n, -100, 100).join(" ")}`),
  },
  {
    slug: "section-steps",
    chapter: "arrays",
    title: "구간 걸음 수",
    difficulty: 2,
    timeLimitMs: 1500,
    statement:
      "만보기에 `N`일 동안의 걸음 수가 기록되어 있습니다. `Q`개의 질문이 주어지며, 각 질문은 `L`일부터 `R`일까지(양 끝 포함) 걸은 걸음 수의 합을 묻습니다. 모든 질문에 답하세요.\n\n질문이 많기 때문에 매번 구간을 직접 더하면 시간이 부족할 수 있습니다.",
    input: "첫 줄에 `N`과 `Q`(1 ≤ N, Q ≤ 100,000)가 주어집니다. 둘째 줄에 날짜별 걸음 수 `N`개(0 이상 30,000 이하)가 주어집니다. 다음 `Q`개의 줄에 `L R`(1 ≤ L ≤ R ≤ N)이 주어집니다.",
    output: "각 질문의 답을 한 줄에 하나씩 출력합니다.",
    samples: [
      { input: "5 3\n1000 2000 3000 4000 5000\n1 3\n2 5\n4 4", output: "6000\n14000\n4000" },
    ],
    hints: [
      "prefix[i] = 1일부터 i일까지의 합을 미리 만들어 두면 어떨까요?",
      "L일부터 R일까지의 합은 prefix[R] - prefix[L - 1] 입니다.",
      "JS에서는 결과를 배열에 모았다가 join(\"\\n\")으로 한 번에 반환하세요.",
    ],
    starter: {
      javascript: jsStarter(`  const [n, q] = lines[0].split(" ").map(Number);
  const steps = lines[1].split(" ").map(Number);
  const out = [];
  for (let i = 0; i < q; i++) {
    const [l, r] = lines[2 + i].split(" ").map(Number);
  }
  const answer = out.join("\\n");`),
      java: javaStarter(`        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int q = Integer.parseInt(st.nextToken());
        long[] steps = new long[n + 1];
        st = new StringTokenizer(br.readLine());
        for (int i = 1; i <= n; i++) steps[i] = Long.parseLong(st.nextToken());
        StringBuilder sb = new StringBuilder();
        // for (int i = 0; i < q; i++) { ... sb.append(sum).append('\\n'); }
        String answer = sb.toString().trim();`),
    },
    reference: (input) => {
      const ls = lines(input);
      const [n, q] = nums(ls[0]);
      const a = nums(ls[1]);
      const p = new Array(n + 1).fill(0);
      for (let i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
      const out: number[] = [];
      for (let i = 0; i < q; i++) {
        const [l, r] = nums(ls[2 + i]);
        out.push(p[r] - p[l - 1]);
      }
      return out.join("\n");
    },
    generate: (rng) =>
      [[1, 1], [5, 5], [10, 20], [100, 100], [1000, 1000], [100000, 100000], [50000, 1], [3, 10], [2, 3], [20000, 5000]].map(([n, q]) => {
        const qs = Array.from({ length: q }, () => {
          const l = rng.int(1, n);
          return `${l} ${rng.int(l, n)}`;
        });
        return `${n} ${q}\n${randArray(rng, n, 0, 30000).join(" ")}\n${qs.join("\n")}`;
      }),
  },
];
