"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { useLocalStorage } from "@/lib/use-local-storage";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { saveSubmission } from "@/app/actions/submissions";
import { DifficultyBadge } from "@/components/difficulty";
import { useApp } from "@/components/providers";
import type { PublicProblem } from "@/lib/content/types";
import { judgeJavaScript } from "@/lib/judge/js-judge";
import { VERDICT_LABEL, type JudgeResult, type Language, type TestCase } from "@/lib/judge/types";
import { isJavaJudgeEnabled, isSupabaseConfigured } from "@/lib/supabase/config";

// 에디터는 브라우저 전용이라 SSR에서 제외한다. https://nextjs.org/docs/app/guides/lazy-loading
const Editor = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-zinc-100 dark:bg-zinc-900" />,
});

type Props = {
  problem: PublicProblem;
  chapter: { slug: string; title: string };
  position: { index: number; total: number };
  next: { slug: string; title: string } | null;
};

type Mode = "run" | "submit";
type Outcome = { mode: Mode; result: JudgeResult; saved?: boolean } | { mode: Mode; error: string };

const LANG_KEY = "codeio:lang";
const codeKey = (slug: string, lang: Language) => `codeio:code:${slug}:${lang}`;

export function Workspace({ problem, chapter, position, next }: Props) {
  const { user, markProgress } = useApp();
  // 언어 선택과 코드는 localStorage에 바로 저장된다(새로고침해도 유지)
  const [langRaw, setLangRaw] = useLocalStorage(LANG_KEY);
  const language: Language = langRaw === "java" ? "java" : "javascript";
  const [savedCode, setSavedCode] = useLocalStorage(codeKey(problem.slug, language));
  const code = savedCode ?? problem.starter[language];
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [running, startRunning] = useTransition();
  const [runningMode, setRunningMode] = useState<Mode | null>(null);
  const [tab, setTab] = useState<"statement" | "hints">("statement");
  const [hintsOpen, setHintsOpen] = useState(0);

  const switchLanguage = (lang: Language) => {
    setLangRaw(lang);
    setOutcome(null);
  };

  const reset = () => {
    if (!confirm("작성한 코드를 지우고 시작 코드로 되돌릴까요?")) return;
    setSavedCode(null);
  };

  const execute = useCallback(
    (mode: Mode) => {
      setRunningMode(mode);
      startRunning(async () => {
        try {
          const o = language === "javascript" ? await runJs(mode) : await runJava(mode);
          setOutcome(o);
          if (mode === "submit" && "result" in o) markProgress(problem.slug, o.result.verdict === "AC");
        } catch (e) {
          setOutcome({ mode, error: e instanceof Error ? e.message : String(e) });
        } finally {
          setRunningMode(null);
        }
      });

      async function runJs(mode: Mode): Promise<Outcome> {
        let tests: TestCase[] = problem.samples.map((s) => ({ input: s.input, expected: s.output }));
        if (mode === "submit") {
          const res = await fetch(`/api/problems/${problem.slug}/tests`);
          if (!res.ok) throw new Error("테스트를 불러오지 못했어요.");
          tests = (await res.json()).tests;
        }
        const result = await judgeJavaScript(code, tests, { timeLimitMs: problem.timeLimitMs, reveal: mode === "run" });
        let saved: boolean | undefined;
        if (mode === "submit" && user) {
          const r = await saveSubmission({
            slug: problem.slug, language, code, verdict: result.verdict, passed: result.passed, total: result.total,
          });
          saved = r.ok;
        }
        return { mode, result, saved };
      }

      async function runJava(mode: Mode): Promise<Outcome> {
        const res = await fetch("/api/judge/java", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ slug: problem.slug, code, mode }),
        });
        const data = await res.json();
        if (!res.ok) return { mode, error: data.error ?? "채점에 실패했어요." };
        return { mode, result: data.result, saved: data.saved };
      }
    },
    [code, language, problem, user, markProgress],
  );

  // Ctrl/Cmd + Enter = 실행, + Shift = 제출
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !running) {
        e.preventDefault();
        execute(e.shiftKey ? "submit" : "run");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [execute, running]);

  const javaDisabled = language === "java" && !isJavaJudgeEnabled;
  const javaNeedsLogin = language === "java" && isSupabaseConfigured && !user;

  return (
    <main className="grid flex-1 grid-rows-[auto_1fr] lg:h-[calc(100dvh-3.5rem)] lg:grid-cols-[minmax(320px,2fr)_3fr] lg:grid-rows-1">
      {/* 왼쪽: 문제 */}
      <section className="overflow-y-auto border-b border-zinc-200 lg:border-r lg:border-b-0 dark:border-zinc-800">
        <div className="sticky top-0 z-10 flex gap-1 border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-950">
          {(["statement", "hints"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-2.5 text-sm ${tab === t ? "border-b-2 border-brand-500 font-medium" : "text-zinc-500"}`}
            >
              {t === "statement" ? "문제" : `힌트 (${problem.hints.length})`}
            </button>
          ))}
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500">
            <Link href={`/learn/${chapter.slug}`} className="hover:underline">{chapter.title}</Link> · {position.index}/{position.total}
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-bold">
            {problem.title} <DifficultyBadge level={problem.difficulty} />
          </h1>

          {tab === "statement" ? (
            <div className="prose prose-sm prose-zinc mt-4 max-w-none dark:prose-invert prose-code:before:content-none prose-code:after:content-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.statement}</ReactMarkdown>
              <h3>입력</h3>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.input}</ReactMarkdown>
              <h3>출력</h3>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.output}</ReactMarkdown>
              {problem.samples.map((s, i) => (
                <div key={i} className="not-prose mt-4 grid gap-2 sm:grid-cols-2">
                  <Sample label={`예제 입력 ${i + 1}`} text={s.input} />
                  <Sample label={`예제 출력 ${i + 1}`} text={s.output} />
                </div>
              ))}
              <p className="mt-6 text-xs text-zinc-500">
                시간 제한: 테스트당 {problem.timeLimitMs / 1000}초 · JavaScript는 <code>solution(input)</code>이 반환한 문자열을, Java는 표준 출력을 채점합니다.
              </p>
            </div>
          ) : (
            <ol className="mt-4 space-y-3">
              {problem.hints.map((h, i) => (
                <li key={i} className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">
                  {i < hintsOpen ? (
                    <p><span className="mr-2 font-mono text-brand-600">#{i + 1}</span>{h}</p>
                  ) : i === hintsOpen ? (
                    <button onClick={() => setHintsOpen(i + 1)} className="text-brand-600 hover:underline">힌트 {i + 1} 열기</button>
                  ) : (
                    <span className="text-zinc-400">힌트 {i + 1} (앞 힌트를 먼저 열어 주세요)</span>
                  )}
                </li>
              ))}
              <li className="pt-2 text-sm">
                <Link href={`/learn/${chapter.slug}`} className="text-zinc-500 hover:underline">개념이 헷갈리면 레슨으로 돌아가기 →</Link>
              </li>
            </ol>
          )}
        </div>
      </section>

      {/* 오른쪽: 에디터 + 결과 */}
      <section className="flex min-h-[600px] flex-col">
        <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
          <select
            value={language}
            onChange={(e) => switchLanguage(e.target.value as Language)}
            className="rounded-md border border-zinc-300 bg-transparent px-2 py-1 text-sm dark:border-zinc-700"
            aria-label="언어 선택"
          >
            <option value="javascript">JavaScript</option>
            <option value="java">Java 25</option>
          </select>
          <button onClick={reset} className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">초기화</button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-xs text-zinc-400 xl:inline">⌘/Ctrl + Enter 실행 · + Shift 제출</span>
            <button
              onClick={() => execute("run")}
              disabled={running || javaNeedsLogin || javaDisabled}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              {runningMode === "run" ? "실행 중…" : "예제 실행"}
            </button>
            <button
              onClick={() => execute("submit")}
              disabled={running || javaNeedsLogin || javaDisabled}
              className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {runningMode === "submit" ? "채점 중…" : "제출"}
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1">
          <Editor key={language} value={code} onChange={setSavedCode} language={language} />
        </div>

        <ResultPanel javaDisabled={javaDisabled} outcome={outcome} running={running} javaNeedsLogin={javaNeedsLogin} loggedIn={!!user} next={next} samples={problem.samples} />
      </section>
    </main>
  );
}

function Sample({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-medium text-zinc-500">
        {label}
        <button onClick={() => navigator.clipboard.writeText(text)} className="hover:text-zinc-900 dark:hover:text-white">복사</button>
      </div>
      <pre className="overflow-x-auto rounded-md bg-zinc-100 p-2 font-mono text-xs dark:bg-zinc-900">{text}</pre>
    </div>
  );
}

function ResultPanel({
  javaDisabled,
  outcome, running, javaNeedsLogin, loggedIn, next, samples,
}: {
  javaDisabled: boolean;
  outcome: Outcome | null;
  running: boolean;
  javaNeedsLogin: boolean;
  loggedIn: boolean;
  next: Props["next"];
  samples: PublicProblem["samples"];
}) {
  const base = "h-56 shrink-0 overflow-y-auto border-t border-zinc-200 p-4 text-sm dark:border-zinc-800";
  if (javaDisabled) {
    return (
      <div className={base}>
        Java 채점 서버는 준비 중이에요. 지금은 코드 작성과 자동 저장만 되고, 실행·채점은 JavaScript로 해 주세요.
      </div>
    );
  }
  if (javaNeedsLogin) {
    return (
      <div className={base}>
        Java 실행은 서버 샌드박스를 사용해서 <Link href="/login" className="text-brand-600 underline">로그인</Link> 후 쓸 수 있어요.
      </div>
    );
  }
  if (running) return <div className={`${base} animate-pulse text-zinc-500`}>코드를 실행하고 있어요…</div>;
  if (!outcome) return <div className={`${base} text-zinc-500`}>예제 실행으로 확인한 뒤 제출해 보세요.</div>;
  if ("error" in outcome) return <div className={`${base} text-red-600`}>{outcome.error}</div>;

  const { result, mode, saved } = outcome;
  const ok = result.verdict === "AC";
  return (
    <div className={base} aria-live="polite">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`text-lg font-bold ${ok ? "text-brand-600" : "text-red-600"}`}>
          {mode === "run" ? (ok ? "예제 통과" : `예제 ${VERDICT_LABEL[result.verdict]}`) : VERDICT_LABEL[result.verdict]}
        </span>
        <span className="text-zinc-500">{result.passed} / {result.total} 통과</span>
        {mode === "submit" && !loggedIn && isSupabaseConfigured && (
          <span className="text-xs text-zinc-500">로그인하면 제출 기록이 저장돼요</span>
        )}
        {mode === "submit" && saved && <span className="text-xs text-zinc-500">기록 저장됨</span>}
        {mode === "submit" && ok && next && (
          <Link href={`/problems/${next.slug}`} className="ml-auto rounded-md bg-zinc-900 px-3 py-1 text-white dark:bg-white dark:text-zinc-900">
            다음 문제: {next.title} →
          </Link>
        )}
      </div>

      {result.compileError && (
        <pre className="mt-3 overflow-x-auto rounded-md bg-red-50 p-3 font-mono text-xs whitespace-pre-wrap text-red-800 dark:bg-red-950 dark:text-red-200">{result.compileError}</pre>
      )}

      {mode === "run" && (
        <ul className="mt-3 space-y-2">
          {result.cases.map((c, i) => (
            <li key={i} className="rounded-md border border-zinc-200 p-2 dark:border-zinc-800">
              <div className="text-xs font-medium">
                예제 {i + 1}: {c.pass ? "✅ 통과" : c.timedOut ? "⏱ 시간 초과" : c.error ? "💥 에러" : "❌ 다름"}
                {c.ms !== undefined && <span className="ml-2 text-zinc-400">{Math.round(c.ms)}ms</span>}
              </div>
              {!c.pass && !c.timedOut && (
                <div className="mt-1 grid gap-2 font-mono text-xs sm:grid-cols-2">
                  <pre className="overflow-x-auto rounded bg-zinc-100 p-1.5 dark:bg-zinc-900">기대:{"\n"}{samples[i]?.output}</pre>
                  <pre className="overflow-x-auto rounded bg-zinc-100 p-1.5 dark:bg-zinc-900">{c.error ? `에러:\n${c.error}` : `실제:\n${c.actual ?? ""}`}</pre>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {mode === "submit" && !ok && result.verdict !== "CE" && (
        <p className="mt-2 text-xs text-zinc-500">
          {(() => {
            const firstFail = result.cases.findIndex((c) => !c.pass);
            const c = result.cases[firstFail];
            if (!c) return null;
            return `${firstFail + 1}번째 테스트에서 실패했어요.${c.error ? ` (${c.error})` : ""} 경계값(최소·최대 입력, 음수, 중복)을 다시 확인해 보세요.`;
          })()}
        </p>
      )}

      {result.logs && (
        <details className="mt-3" open={mode === "run"}>
          <summary className="cursor-pointer text-xs text-zinc-500">콘솔 출력</summary>
          <pre className="mt-1 max-h-32 overflow-auto rounded bg-zinc-100 p-2 font-mono text-xs dark:bg-zinc-900">{result.logs}</pre>
        </details>
      )}
    </div>
  );
}
