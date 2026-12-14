import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums, randArray } from "./_helpers";

export const stackQueue: ProblemDefinition[] = [
  {
    slug: "bracket-check",
    chapter: "stack-queue",
    title: "괄호 짝 맞추기",
    difficulty: 1,
    timeLimitMs: 1000,
    statement: "`(`, `)`, `[`, `]`, `{`, `}`로만 이루어진 문자열이 주어집니다. 모든 괄호가 올바르게 짝지어져 있는지 판단하세요. 여는 괄호는 같은 종류의 닫는 괄호로, 열린 순서의 반대로 닫혀야 합니다.",
    input: "첫 줄에 괄호 문자열이 주어집니다. 길이는 1 이상 100,000 이하입니다.",
    output: "올바르면 `YES`, 아니면 `NO`를 출력합니다.",
    samples: [
      { input: "{[()]}()", output: "YES" },
      { input: "([)]", output: "NO" },
    ],
    hints: ["여는 괄호는 스택에 넣고, 닫는 괄호를 만나면 스택 맨 위와 짝이 맞는지 확인하세요.", "끝났을 때 스택이 비어 있어야 정답입니다."],
    starter: {
      javascript: jsStarter(`  const s = lines[0];
  const stack = [];
  let answer = "NO";`),
      java: javaStarter(`        String s = br.readLine().trim();
        Deque<Character> stack = new ArrayDeque<>();
        String answer = "NO";`),
    },
    reference: (input) => {
      const s = lines(input)[0].trim();
      const pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      const st: string[] = [];
      for (const c of s) {
        if (c in pair) { if (st.pop() !== pair[c]) return "NO"; }
        else st.push(c);
      }
      return st.length === 0 ? "YES" : "NO";
    },
    generate: (rng) => {
      const valid = (n: number): string => {
        if (n === 0) return "";
        const [o, c] = rng.pick([["(", ")"], ["[", "]"], ["{", "}"]] as const);
        const inner = rng.int(0, n - 1);
        return o + valid(Math.min(inner, 200)) + c + valid(n - 1 - inner > 200 ? 200 : n - 1 - inner);
      };
      const deep = "([{".repeat(10000) + "}])".repeat(10000);
      return [
        "(", ")", "()", "(]", valid(5), valid(50), valid(300), deep, deep.slice(1),
        valid(100).replace("(", "["), "((((", "{}[]()".repeat(1000),
      ];
    },
  },
  {
    slug: "next-taller",
    chapter: "stack-queue",
    title: "오른쪽의 더 큰 건물",
    difficulty: 2,
    timeLimitMs: 1500,
    statement: "일렬로 선 건물 `N`채의 높이가 왼쪽부터 주어집니다. 각 건물마다 오른쪽에 있는 건물 중 자신보다 **더 높은** 첫 번째 건물의 높이를 구하세요. 없으면 `-1`입니다.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 100,000)이 주어집니다. 둘째 줄에 건물 높이 `N`개(1 이상 1,000,000 이하)가 주어집니다.",
    output: "각 건물의 답을 공백으로 구분해 한 줄에 출력합니다.",
    samples: [
      { input: "5\n3 5 2 7 4", output: "5 7 7 -1 -1" },
    ],
    hints: ["매 건물마다 오른쪽을 전부 보면 O(N²)입니다.", "아직 답을 못 찾은 건물의 인덱스를 스택에 쌓아 두고, 더 높은 건물이 나오면 꺼내면서 답을 채워 보세요. 이것을 '단조 스택'이라고 부릅니다."],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const h = lines[1].split(" ").map(Number);
  const result = new Array(n).fill(-1);
  const answer = result.join(" ");`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = Integer.parseInt(st.nextToken());
        int[] result = new int[n];
        Arrays.fill(result, -1);
        StringBuilder sb = new StringBuilder();
        String answer = sb.toString().trim();`),
    },
    reference: (input) => {
      const ls = lines(input);
      const n = Number(ls[0]);
      const h = nums(ls[1]);
      const res = new Array(n).fill(-1);
      const st: number[] = [];
      for (let i = 0; i < n; i++) {
        while (st.length && h[st[st.length - 1]] < h[i]) res[st.pop()!] = h[i];
        st.push(i);
      }
      return res.join(" ");
    },
    generate: (rng) =>
      [1, 2, 5, 10, 100, 1000, 100000].map((n) => `${n}\n${randArray(rng, n, 1, 1_000_000).join(" ")}`)
        .concat([
          `100000\n${Array.from({ length: 100000 }, (_, i) => 100000 - i).join(" ")}`,
          `100000\n${Array.from({ length: 100000 }, (_, i) => i + 1).join(" ")}`,
          `6\n4 4 4 4 4 4`,
        ]),
  },
];
