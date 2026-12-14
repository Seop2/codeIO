// codeIO Java 채점 Worker
// Next.js 앱이 서비스 바인딩(또는 HTTPS + 비밀 토큰)으로 호출한다.
// 컨테이너 안에서는 컴파일·실행만 하고, 기대 출력과의 비교는 Next.js 서버가 한다.
// 문서: https://developers.cloudflare.com/sandbox/ , https://developers.cloudflare.com/containers/
import { Files, SandboxFileError, SandboxProtocolError } from "@cloudflare/sandbox";
import { DurableObject } from "cloudflare:workers";
import { z } from "zod";

interface Env {
  SANDBOX: DurableObjectNamespace<Sandbox>;
  /** 서비스 바인딩이 아닌 HTTPS로 부를 때 확인하는 토큰 (wrangler secret put JUDGE_SECRET) */
  JUDGE_SECRET?: string;
}

const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_OUTPUT_BYTES = 4 * 1024 * 1024;

export const RunRequest = z.object({
  code: z.string().min(1).max(50_000),
  inputs: z.array(z.string()).min(1).max(30),
  timeLimitMs: z.number().int().min(100).max(10_000),
  /** 같은 키는 같은 컨테이너를 재사용한다(사용자별 샌드박스). */
  sandboxKey: z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/),
});
export type RunRequest = z.infer<typeof RunRequest>;

export type RunResponse =
  | { status: "compile-error"; message: string }
  | { status: "ok"; cases: { stdout: string; stderr: string; exitCode: number; ms: number }[] };

export class Sandbox extends DurableObject<Env> {
  async run(req: RunRequest): Promise<RunResponse> {
    const container = await this.ensureRunning();
    const files = new Files(container);
    const dir = `/workspace/${crypto.randomUUID()}`;

    try {
      await files.writeFile(`${dir}/Main.java`, req.code);
      await Promise.all(req.inputs.map((input, i) => files.writeFile(`${dir}/in_${i}.txt`, input)));
      await exec(container, ["chown", "-R", "runner", dir]);

      // 사용자 코드는 권한 없는 runner 계정으로, 인터넷 없이 실행된다.
      const out = await exec(
        container,
        ["/opt/judge/run.sh", dir, String(req.timeLimitMs), String(req.inputs.length)],
        "runner",
      );
      if (out.stdout.includes("COMPILE_ERROR")) {
        const message = await readText(files, `${dir}/compile.txt`);
        return { status: "compile-error", message: message.replaceAll(`${dir}/`, "") };
      }

      const meta = new Map<number, { exitCode: number; ms: number }>();
      for (const line of out.stdout.split("\n")) {
        const m = /^CASE (\d+) (\d+) (\d+)$/.exec(line.trim());
        if (m) meta.set(Number(m[1]), { exitCode: Number(m[2]), ms: Number(m[3]) });
      }
      const ran = req.inputs.slice(0, Math.max(...meta.keys(), -1) + 1);
      const cases = await Promise.all(
        ran.map(async (_, i) => ({
          stdout: await readText(files, `${dir}/out_${i}.txt`),
          stderr: (await readText(files, `${dir}/err_${i}.txt`)).slice(0, 4000),
          exitCode: meta.get(i)?.exitCode ?? 137,
          ms: meta.get(i)?.ms ?? 0,
        })),
      );
      return { status: "ok", cases };
    } finally {
      // 다음 제출에 흔적이 남지 않게 작업 디렉터리를 지운다.
      await exec(container, ["rm", "-rf", dir]).catch(() => {});
    }
  }

  private async ensureRunning(): Promise<Container> {
    const container = this.ctx.container;
    if (!container) throw new Error("Container attachment is unavailable");
    if (!container.running) {
      container.start({ image: container.images.sandbox, instance: "lite", enableInternet: false });
      await container.setInactivityTimeout(INACTIVITY_TIMEOUT_MS);
    }
    return container;
  }
}

async function exec(container: Container, argv: string[], user?: string) {
  const proc = await container.exec(argv, { cwd: "/workspace", user });
  const { exitCode, stdout, stderr } = await proc.output();
  const dec = new TextDecoder();
  return { exitCode, stdout: dec.decode(stdout), stderr: dec.decode(stderr) };
}

async function readText(files: Files, path: string) {
  try {
    const res = await files.readFile(path);
    const buf = await res.arrayBuffer();
    return new TextDecoder().decode(buf.byteLength > MAX_OUTPUT_BYTES ? buf.slice(0, MAX_OUTPUT_BYTES) : buf);
  } catch (e) {
    if (SandboxFileError.is(e) && e.code === "ENOENT") return "";
    throw e;
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/run" || request.method !== "POST") return new Response("Not found", { status: 404 });

    // 서비스 바인딩 호출은 공개 인터넷을 거치지 않는다. HTTPS로 열어 둘 때는 토큰을 확인한다.
    if (env.JUDGE_SECRET && request.headers.get("authorization") !== `Bearer ${env.JUDGE_SECRET}`) {
      return new Response("Unauthorized", { status: 401 });
    }

    let body: RunRequest;
    try {
      body = RunRequest.parse(await request.json());
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    try {
      const sandbox = env.SANDBOX.getByName(body.sandboxKey);
      return Response.json(await sandbox.run(body));
    } catch (cause) {
      console.error({ event: "judge.failed", error: cause instanceof Error ? cause.stack : String(cause) });
      const msg = SandboxProtocolError.is(cause) ? "sandbox protocol error" : "judge failed";
      return Response.json({ error: msg }, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
