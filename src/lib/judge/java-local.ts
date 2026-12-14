import "server-only";
// 로컬 개발용 Java 실행기. JDK(javac, java)가 PATH에 있어야 한다.
// 배포 환경에서는 쓰지 않는다(Cloudflare Workers에는 child_process가 없다).
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { JavaRunRequest, JavaRunResponse } from "./java-executor";

function run(cmd: string, args: string[], opts: { cwd: string; input?: string; timeoutMs?: number }) {
  return new Promise<{ code: number; stdout: string; stderr: string; ms: number; timedOut: boolean }>((resolve) => {
    const start = performance.now();
    const child = spawn(cmd, args, { cwd: opts.cwd });
    let stdout = "", stderr = "", timedOut = false;
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    // 일부 환경에서 JVM이 찍는 안내 줄은 사용자 출력에서 뺀다.
    const clean = (t: string) => t.replace(/^Picked up (JAVA_TOOL_OPTIONS|_JAVA_OPTIONS):.*\n?/gm, "");
    const timer = opts.timeoutMs
      ? setTimeout(() => { timedOut = true; child.kill("SIGKILL"); }, opts.timeoutMs)
      : undefined;
    child.on("error", (e) => { stderr += String(e); });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: timedOut ? 137 : (code ?? 1), stdout, stderr: clean(stderr), ms: Math.round(performance.now() - start), timedOut });
    });
    child.stdin.on("error", () => {});
    child.stdin.end(opts.input ?? "");
  });
}

export async function runJavaLocally(req: JavaRunRequest): Promise<JavaRunResponse> {
  const dir = await mkdtemp(path.join(tmpdir(), "codeio-"));
  try {
    await writeFile(path.join(dir, "Main.java"), req.code);
    const c = await run("javac", ["-encoding", "UTF-8", "Main.java"], { cwd: dir, timeoutMs: 20_000 });
    if (c.code !== 0) {
      return { status: "compile-error", message: c.stderr || c.stdout || "javac 실행 실패 (JDK가 설치되어 있나요?)" };
    }
    const cases = [];
    for (const input of req.inputs) {
      const r = await run("java", ["-Xss64m", "-Xmx256m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-cp", ".", "Main"], {
        cwd: dir,
        input,
        timeoutMs: req.timeLimitMs + 1000,
      });
      cases.push({ stdout: r.stdout, stderr: r.stderr.slice(0, 4000), exitCode: r.code, ms: r.ms });
      if (r.code !== 0) break; // 시간 초과·런타임 에러가 나면 나머지 테스트는 돌리지 않는다
    }
    return { status: "ok", cases };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
