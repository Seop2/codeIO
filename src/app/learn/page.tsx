import type { Metadata } from "next";
import Link from "next/link";
import { CHAPTERS, TRACK } from "@/content/chapters";
import { NextProblemLink, ProgressBar } from "@/components/progress";
import { listProblems } from "@/lib/content/problems";

export const metadata: Metadata = { title: "학습" };

export default function LearnPage() {
  const all = listProblems();
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <p className="text-sm text-brand-600">트랙</p>
      <h1 className="text-3xl font-bold">{TRACK.title}</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">{TRACK.description}</p>
      <ProgressBar slugs={all.map((p) => p.slug)} className="mt-6 max-w-md" />
      <div className="mt-4"><NextProblemLink order={all.map(({ slug, title }) => ({ slug, title }))} /></div>

      <ol className="mt-10 space-y-3">
        {CHAPTERS.map((c, i) => {
          const problems = all.filter((p) => p.chapter === c.slug);
          return (
            <li key={c.slug}>
              <Link href={`/learn/${c.slug}`} className="flex items-center gap-4 rounded-xl border border-zinc-200 p-4 hover:border-brand-500 dark:border-zinc-800">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-zinc-100 font-mono text-sm dark:bg-zinc-900">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{c.title}</h2>
                  <p className="text-sm text-zinc-500">{c.summary}</p>
                </div>
                <ProgressBar slugs={problems.map((p) => p.slug)} className="hidden w-40 sm:block" />
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
