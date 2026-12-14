import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHAPTERS, getChapter } from "@/content/chapters";
import { DifficultyBadge } from "@/components/difficulty";
import { ProgressBar, StatusDot } from "@/components/progress";
import { listProblems } from "@/lib/content/problems";

// 레슨은 빌드 시 정적으로 만든다(SEO). https://nextjs.org/docs/app/api-reference/functions/generate-static-params
export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ chapter: c.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/learn/[chapter]">): Promise<Metadata> {
  const c = getChapter((await params).chapter);
  return { title: c?.title, description: c?.summary };
}

export default async function ChapterPage({ params }: PageProps<"/learn/[chapter]">) {
  const { chapter: slug } = await params;
  const chapter = getChapter(slug);
  if (!chapter) notFound();
  const index = CHAPTERS.findIndex((c) => c.slug === slug);
  const { default: Lesson } = await import(`@/content/lessons/${slug}.mdx`);
  const problems = listProblems(slug);
  const prev = CHAPTERS[index - 1];
  const next = CHAPTERS[index + 1];

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_320px]">
      <article>
        <Link href="/learn" className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">← 전체 챕터</Link>
        <p className="mt-4 font-mono text-sm text-brand-600">CH.{index + 1}</p>
        <h1 className="text-3xl font-bold">{chapter.title}</h1>
        <div className="prose prose-zinc mt-8 max-w-none dark:prose-invert prose-pre:bg-zinc-900 prose-code:before:content-none prose-code:after:content-none">
          <Lesson />
        </div>
        <nav className="mt-12 flex justify-between border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
          {prev ? <Link href={`/learn/${prev.slug}`}>← {prev.title}</Link> : <span />}
          {next ? <Link href={`/learn/${next.slug}`}>{next.title} →</Link> : <span />}
        </nav>
      </article>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <h2 className="font-semibold">이 챕터의 문제</h2>
          <ProgressBar slugs={problems.map((p) => p.slug)} className="mt-3" />
          <ol className="mt-4 space-y-1">
            {problems.map((p) => (
              <li key={p.slug}>
                <Link href={`/problems/${p.slug}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900">
                  <StatusDot slug={p.slug} />
                  <span className="flex-1">{p.title}</span>
                  <DifficultyBadge level={p.difficulty} />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </main>
  );
}
