"use client";
import Link from "next/link";
import { useApp } from "./providers";

export function ProgressBar({ slugs, className = "" }: { slugs: string[]; className?: string }) {
  const { progress } = useApp();
  const solved = slugs.filter((s) => progress[s] === "solved").length;
  const pct = slugs.length ? Math.round((solved / slugs.length) * 100) : 0;
  return (
    <div className={className}>
      <div className="flex justify-between text-xs text-zinc-500">
        <span>{solved} / {slugs.length} 해결</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function StatusDot({ slug }: { slug: string }) {
  const { progress } = useApp();
  const s = progress[slug];
  if (s === "solved") return <span className="text-brand-600" title="해결">●</span>;
  if (s === "attempted") return <span className="text-amber-500" title="시도">◐</span>;
  return <span className="text-zinc-300 dark:text-zinc-700" title="미시도">○</span>;
}

export function NextProblemLink({ order }: { order: { slug: string; title: string }[] }) {
  const { progress } = useApp();
  const next = order.find((p) => progress[p.slug] !== "solved");
  if (!next) return <span className="text-sm text-brand-600">모든 문제를 해결했어요 🎉</span>;
  return (
    <Link href={`/problems/${next.slug}`} className="inline-flex rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
      이어서 풀기: {next.title} →
    </Link>
  );
}
