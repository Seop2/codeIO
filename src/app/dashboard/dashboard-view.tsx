"use client";
import Link from "next/link";
import { DifficultyBadge } from "@/components/difficulty";
import { NextProblemLink, ProgressBar, StatusDot } from "@/components/progress";
import { useApp } from "@/components/providers";
import type { Chapter, Difficulty } from "@/lib/content/types";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type P = { slug: string; title: string; chapter: string; difficulty: Difficulty };

export function DashboardView({ chapters, problems }: { chapters: Chapter[]; problems: P[] }) {
  const { user, progress } = useApp();
  const solved = problems.filter((p) => progress[p.slug] === "solved").length;
  const attempted = problems.filter((p) => progress[p.slug] === "attempted").length;
  const chaptersDone = chapters.filter((c) => problems.filter((p) => p.chapter === c.slug).every((p) => progress[p.slug] === "solved")).length;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">내 진도</h1>
      {!user && isSupabaseConfigured && (
        <p className="mt-2 text-sm text-zinc-500">
          지금은 이 브라우저에만 저장되고 있어요. <Link href="/login?next=/dashboard" className="text-brand-600 underline">로그인</Link>하면 기기 간에 이어서 학습할 수 있어요.
        </p>
      )}

      <dl className="mt-8 grid grid-cols-3 gap-3">
        {[
          ["해결한 문제", `${solved}`, `/ ${problems.length}`],
          ["시도 중", `${attempted}`, "문제"],
          ["완료한 챕터", `${chaptersDone}`, `/ ${chapters.length}`],
        ].map(([label, value, unit]) => (
          <div key={label} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <dt className="text-xs text-zinc-500">{label}</dt>
            <dd className="mt-1 text-2xl font-bold">
              {value} <span className="text-sm font-normal text-zinc-400">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6"><NextProblemLink order={problems} /></div>

      <div className="mt-10 space-y-6">
        {chapters.map((c) => {
          const ps = problems.filter((p) => p.chapter === c.slug);
          return (
            <section key={c.slug}>
              <div className="flex items-center gap-4">
                <h2 className="font-semibold"><Link href={`/learn/${c.slug}`} className="hover:underline">{c.title}</Link></h2>
                <ProgressBar slugs={ps.map((p) => p.slug)} className="ml-auto w-48" />
              </div>
              <ul className="mt-2 divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-900 dark:border-zinc-800">
                {ps.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/problems/${p.slug}`} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900">
                      <StatusDot slug={p.slug} />
                      <span className="flex-1">{p.title}</span>
                      <DifficultyBadge level={p.difficulty} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
