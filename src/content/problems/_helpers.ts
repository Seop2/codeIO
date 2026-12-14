import type { Rng } from "@/lib/content/types";

export const lines = (input: string) => input.trim().split("\n");
export const nums = (line: string) => line.trim().split(/\s+/).map(Number);

export const randArray = (rng: Rng, n: number, min: number, max: number) =>
  Array.from({ length: n }, () => rng.int(min, max));

/** 시작 코드 템플릿: JS는 solution(input) 함수, Java는 표준입출력 Main 클래스 */
export const jsStarter = (body: string) => `function solution(input) {
  const lines = input.trim().split("\\n");
${body}
  // 여기에 풀이를 작성하세요

  return String(answer);
}
`;

export const javaStarter = (body: string) => `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
${body}
        // 여기에 풀이를 작성하세요

        System.out.println(answer);
    }
}
`;
