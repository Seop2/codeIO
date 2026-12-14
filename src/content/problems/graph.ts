import type { ProblemDefinition, Rng } from "@/lib/content/types";
import { javaStarter, jsStarter, lines, nums } from "./_helpers";

const grid = (rng: Rng, r: number, c: number, landRate: number) =>
  Array.from({ length: r }, () => Array.from({ length: c }, () => (rng.int(1, 100) <= landRate ? "1" : "0")).join(""));

export const graph: ProblemDefinition[] = [
  {
    slug: "count-islands",
    chapter: "bfs-dfs",
    title: "섬의 개수",
    difficulty: 2,
    timeLimitMs: 2000,
    statement: "`R × C` 크기의 지도가 주어집니다. `1`은 땅, `0`은 바다입니다. 상하좌우로 이어진 땅은 하나의 섬입니다(대각선은 이어지지 않음). 섬이 모두 몇 개인지 구하세요.",
    input: "첫 줄에 `R`과 `C`(1 ≤ R, C ≤ 500)가 주어집니다. 다음 `R`개의 줄에 길이 `C`의 `0`/`1` 문자열이 주어집니다.",
    output: "섬의 개수를 출력합니다.",
    samples: [{ input: "4 5\n11000\n11001\n00011\n10000", output: "3" }],
    hints: ["아직 방문하지 않은 땅을 만나면 섬 개수를 1 늘리고, 거기서 BFS/DFS로 이어진 땅을 모두 방문 처리하세요.", "500×500에서 재귀 DFS는 스택이 넘칠 수 있습니다. 큐(배열 + 포인터)를 쓰는 BFS가 안전합니다."],
    starter: {
      javascript: jsStarter(`  const [r, c] = lines[0].split(" ").map(Number);
  const map = lines.slice(1, 1 + r);
  const visited = Array.from({ length: r }, () => new Array(c).fill(false));
  let answer = 0;`),
      java: javaStarter(`        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken());
        int c = Integer.parseInt(st.nextToken());
        char[][] map = new char[r][];
        for (int i = 0; i < r; i++) map[i] = br.readLine().trim().toCharArray();
        boolean[][] visited = new boolean[r][c];
        int answer = 0;`),
    },
    reference: (input) => {
      const ls = lines(input);
      const [r, c] = nums(ls[0]);
      const g = ls.slice(1, 1 + r).map((l) => l.trim());
      const seen = new Uint8Array(r * c);
      let count = 0;
      const q = new Int32Array(r * c);
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
        if (g[i][j] !== "1" || seen[i * c + j]) continue;
        count++;
        let h = 0, t = 0;
        q[t++] = i * c + j; seen[i * c + j] = 1;
        while (h < t) {
          const cur = q[h++], y = (cur / c) | 0, x = cur % c;
          for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ny = y + dy, nx = x + dx;
            if (ny < 0 || nx < 0 || ny >= r || nx >= c) continue;
            const k = ny * c + nx;
            if (!seen[k] && g[ny][nx] === "1") { seen[k] = 1; q[t++] = k; }
          }
        }
      }
      return String(count);
    },
    generate: (rng) =>
      [[1, 1, 50], [1, 10, 50], [5, 5, 40], [20, 30, 45], [100, 100, 50], [500, 500, 60], [500, 500, 100], [500, 500, 0], [300, 400, 30], [2, 500, 50]].map(
        ([r, c, rate]) => `${r} ${c}\n${grid(rng, r, c, rate).join("\n")}`,
      ),
  },
  {
    slug: "maze-escape",
    chapter: "bfs-dfs",
    title: "미로 탈출 최단 거리",
    difficulty: 2,
    timeLimitMs: 2000,
    statement: "`R × C` 미로에서 `S`는 출발점, `E`는 출구, `#`은 벽, `.`은 길입니다. 한 번에 상하좌우 한 칸씩 움직일 수 있을 때, `S`에서 `E`까지 가는 최소 이동 횟수를 구하세요. 갈 수 없으면 `-1`입니다.",
    input: "첫 줄에 `R`과 `C`(2 ≤ R, C ≤ 500)가 주어집니다. 다음 `R`개의 줄에 미로가 주어집니다. `S`와 `E`는 정확히 하나씩 있습니다.",
    output: "최소 이동 횟수를 출력합니다.",
    samples: [{ input: "3 4\nS.#.\n.##.\n...E", output: "5" }],
    hints: ["가중치가 모두 1인 그래프의 최단 거리는 BFS가 보장합니다.", "dist 배열을 -1로 초기화하고, 처음 방문할 때 dist[이웃] = dist[현재] + 1 로 채우세요."],
    starter: {
      javascript: jsStarter(`  const [r, c] = lines[0].split(" ").map(Number);
  const maze = lines.slice(1, 1 + r);
  let answer = -1;`),
      java: javaStarter(`        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken());
        int c = Integer.parseInt(st.nextToken());
        char[][] maze = new char[r][];
        for (int i = 0; i < r; i++) maze[i] = br.readLine().trim().toCharArray();
        int answer = -1;`),
    },
    reference: (input) => {
      const ls = lines(input);
      const [r, c] = nums(ls[0]);
      const g = ls.slice(1, 1 + r).map((l) => l.trim());
      const dist = new Int32Array(r * c).fill(-1);
      const q = new Int32Array(r * c);
      let h = 0, t = 0, end = -1;
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
        if (g[i][j] === "S") { q[t++] = i * c + j; dist[i * c + j] = 0; }
        if (g[i][j] === "E") end = i * c + j;
      }
      while (h < t) {
        const cur = q[h++], y = (cur / c) | 0, x = cur % c;
        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ny = y + dy, nx = x + dx;
          if (ny < 0 || nx < 0 || ny >= r || nx >= c || g[ny][nx] === "#") continue;
          const k = ny * c + nx;
          if (dist[k] === -1) { dist[k] = dist[cur] + 1; q[t++] = k; }
        }
      }
      return String(dist[end]);
    },
    generate: (rng) =>
      [[2, 2, 0], [3, 3, 20], [10, 10, 25], [50, 50, 30], [100, 200, 30], [500, 500, 20], [500, 500, 35], [500, 500, 0], [2, 500, 10], [300, 300, 45]].map(
        ([r, c, wall]) => {
          const g = Array.from({ length: r }, () => Array.from({ length: c }, (): string => (rng.int(1, 100) <= wall ? "#" : ".")));
          const s = [rng.int(0, r - 1), rng.int(0, c - 1)];
          let e = [rng.int(0, r - 1), rng.int(0, c - 1)];
          while (e[0] === s[0] && e[1] === s[1]) e = [rng.int(0, r - 1), rng.int(0, c - 1)];
          g[s[0]][s[1]] = "S";
          g[e[0]][e[1]] = "E";
          return `${r} ${c}\n${g.map((row) => row.join("")).join("\n")}`;
        },
      ),
  },
];
