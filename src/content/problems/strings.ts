import type { ProblemDefinition } from "@/lib/content/types";
import { javaStarter, jsStarter, lines } from "./_helpers";

const WORDS = ["code", "io", "array", "stack", "queue", "graph", "tree", "sort", "hash", "loop", "java", "script", "node", "edge", "map"];
const LETTERS = "abcdefghijklmnopqrstuvwxyz";

export const strings: ProblemDefinition[] = [
  {
    slug: "reverse-sentence",
    chapter: "strings",
    title: "문장 거꾸로 읽기",
    difficulty: 1,
    timeLimitMs: 1000,
    statement: "영어 소문자 단어들이 공백 하나로 구분된 문장이 주어집니다. 단어의 순서를 거꾸로 바꾼 문장을 출력하세요. 단어 안의 글자 순서는 바꾸지 않습니다.",
    input: "첫 줄에 문장이 주어집니다. 문장은 1개 이상 1,000개 이하의 단어로 이루어집니다.",
    output: "단어 순서를 뒤집은 문장을 출력합니다.",
    samples: [
      { input: "i love algorithm", output: "algorithm love i" },
      { input: "hello", output: "hello" },
    ],
    hints: ["split으로 단어 배열을 만든 뒤 뒤집고 다시 이어 붙이면 됩니다.", "Java는 StringBuilder로 뒤에서부터 붙이면 깔끔해요."],
    starter: {
      javascript: jsStarter(`  const sentence = lines[0];
  let answer = "";`),
      java: javaStarter(`        String sentence = br.readLine().trim();
        String answer = "";`),
    },
    reference: (input) => lines(input)[0].trim().split(" ").reverse().join(" "),
    generate: (rng) =>
      [1, 2, 3, 10, 50, 200, 1000, 5, 7, 999].map((n) => Array.from({ length: n }, () => rng.pick(WORDS)).join(" ")),
  },
  {
    slug: "compress-string",
    chapter: "strings",
    title: "문자열 압축",
    difficulty: 2,
    timeLimitMs: 1000,
    statement:
      "같은 문자가 연속으로 나오면 `문자 + 반복 횟수`로 줄여 쓰려고 합니다. 예를 들어 `aaabcc`는 `a3b1c2`가 됩니다. 반복 횟수가 1이어도 숫자를 적습니다.\n\n주어진 문자열을 이 규칙으로 압축한 결과를 출력하세요.",
    input: "첫 줄에 영어 소문자로 이루어진 문자열이 주어집니다. 길이는 1 이상 100,000 이하입니다.",
    output: "압축한 문자열을 출력합니다.",
    samples: [
      { input: "aaabcc", output: "a3b1c2" },
      { input: "z", output: "z1" },
    ],
    hints: ["현재 문자와 개수를 들고 다니다가 문자가 바뀌는 순간 결과에 기록하세요.", "반복문이 끝난 뒤 마지막 묶음을 기록하는 것을 잊지 마세요."],
    starter: {
      javascript: jsStarter(`  const s = lines[0];
  let answer = "";`),
      java: javaStarter(`        String s = br.readLine().trim();
        StringBuilder sb = new StringBuilder();
        String answer = sb.toString();`),
    },
    reference: (input) => {
      const s = lines(input)[0].trim();
      let out = "";
      let i = 0;
      while (i < s.length) {
        let j = i;
        while (j < s.length && s[j] === s[i]) j++;
        out += s[i] + (j - i);
        i = j;
      }
      return out;
    },
    generate: (rng) =>
      [1, 2, 5, 20, 100, 1000, 100000, 12, 30, 99999].map((n) => {
        let s = "";
        while (s.length < n) s += rng.pick(LETTERS.slice(0, 3).split("")).repeat(rng.int(1, 12));
        return s.slice(0, n);
      }),
  },
];
