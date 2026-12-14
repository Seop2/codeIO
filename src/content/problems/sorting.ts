import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums } from "./_helpers";

const NAMES = ["mina", "jun", "seo", "hana", "doyun", "yuna", "joon", "ara", "taeo", "rin", "eun", "sol"];

export const sorting: ProblemDefinition[] = [
  {
    slug: "ranking-board",
    chapter: "sorting",
    title: "성적표 정렬",
    difficulty: 1,
    timeLimitMs: 1500,
    statement: "학생 `N`명의 이름과 점수가 주어집니다. 점수가 높은 순서로, 점수가 같으면 이름의 사전순으로 학생 이름을 출력하세요. 이름은 모두 다릅니다.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 100,000)이 주어집니다. 다음 `N`개의 줄에 이름(영어 소문자, 20자 이하)과 점수(0 이상 100 이하)가 공백으로 구분되어 주어집니다.",
    output: "정렬된 순서대로 이름을 한 줄에 하나씩 출력합니다.",
    samples: [{ input: "4\nmina 90\njun 85\nara 90\nsol 70", output: "ara\nmina\njun\nsol" }],
    hints: ["비교 함수에서 점수를 먼저 비교하고, 같을 때만 이름을 비교하세요.", "JS에서 문자열 비교는 a < b ? -1 : 1 처럼 쓸 수 있어요. localeCompare는 언어 설정에 따라 결과가 달라질 수 있습니다."],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const students = lines.slice(1, 1 + n).map((line) => {
    const [name, score] = line.split(" ");
    return { name, score: Number(score) };
  });
  let answer = "";`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        String[] names = new String[n];
        int[] scores = new int[n];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            names[i] = st.nextToken();
            scores[i] = Integer.parseInt(st.nextToken());
        }
        String answer = "";`),
    },
    reference: (input) => {
      const ls = lines(input);
      const n = Number(ls[0]);
      const s = ls.slice(1, 1 + n).map((l) => { const [name, sc] = l.trim().split(" "); return { name, sc: Number(sc) }; });
      s.sort((a, b) => b.sc - a.sc || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return s.map((x) => x.name).join("\n");
    },
    generate: (rng) =>
      [1, 2, 5, 12, 100, 1000, 50000, 30, 3, 50].map((n) => {
        const used = new Set<string>();
        const rows: string[] = [];
        while (rows.length < n) {
          const name = rng.pick(NAMES) + (n > 12 ? rows.length : "");
          if (used.has(name)) continue;
          used.add(name);
          rows.push(`${name} ${rng.int(0, 100)}`);
        }
        return `${n}\n${rows.join("\n")}`;
      }),
  },
  {
    slug: "merge-meetings",
    chapter: "sorting",
    title: "회의 시간 합치기",
    difficulty: 2,
    timeLimitMs: 1500,
    statement: "회의실 예약 `N`건이 `시작 끝` 형태로 주어집니다. 시간이 겹치거나 맞닿는 예약(앞 예약의 끝 ≥ 뒤 예약의 시작)은 하나로 합칩니다. 합친 뒤 남는 예약을 시작 시간 순서로 출력하세요.",
    input: "첫 줄에 `N`(1 ≤ N ≤ 100,000)이 주어집니다. 다음 `N`개의 줄에 정수 `S E`(0 ≤ S < E ≤ 1,000,000,000)가 주어집니다.",
    output: "첫 줄에 합친 예약 수 `M`을 출력하고, 다음 `M`개의 줄에 각 예약의 `시작 끝`을 출력합니다.",
    samples: [{ input: "4\n1 3\n8 10\n2 6\n6 7", output: "2\n1 7\n8 10" }],
    hints: ["시작 시간 기준으로 정렬하면, 겹치는 예약은 항상 바로 옆에 붙어 있게 됩니다.", "마지막으로 합친 구간의 끝과 다음 구간의 시작을 비교하세요."],
    starter: {
      javascript: jsStarter(`  const n = Number(lines[0]);
  const meetings = lines.slice(1, 1 + n).map((l) => l.split(" ").map(Number));
  let answer = "";`),
      java: javaStarter(`        int n = Integer.parseInt(br.readLine().trim());
        long[][] meetings = new long[n][2];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            meetings[i][0] = Long.parseLong(st.nextToken());
            meetings[i][1] = Long.parseLong(st.nextToken());
        }
        String answer = "";`),
    },
    reference: (input) => {
      const ls = lines(input);
      const n = Number(ls[0]);
      const m = ls.slice(1, 1 + n).map(nums).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const out: number[][] = [];
      for (const [s, e] of m) {
        const last = out[out.length - 1];
        if (last && last[1] >= s) last[1] = Math.max(last[1], e);
        else out.push([s, e]);
      }
      return [String(out.length), ...out.map((x) => x.join(" "))].join("\n");
    },
    generate: (rng) =>
      [[1, 10], [2, 10], [5, 20], [10, 100], [100, 1000], [1000, 1_000_000], [100000, 1_000_000_000], [20000, 300000], [50, 60]].map(([n, max]) => {
        const rows = Array.from({ length: n }, () => {
          const s = rng.int(0, max - 1);
          return `${s} ${rng.int(s + 1, Math.min(max, s + Math.max(1, Math.floor(max / Math.max(1, n / 3)))))}`;
        });
        return `${n}\n${rows.join("\n")}`;
      }),
  },
];
