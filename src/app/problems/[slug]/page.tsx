import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChapter } from "@/content/chapters";
import { getPublicProblem, listProblems } from "@/lib/content/problems";
import { Workspace } from "./workspace";

export function generateStaticParams() {
  return listProblems().map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const p = getPublicProblem((await params).slug);
  return { title: p?.title };
}

export default async function ProblemPage({ params }: PageProps<"/problems/[slug]">) {
  const { slug } = await params;
  const problem = getPublicProblem(slug);
  if (!problem) notFound();
  const chapter = getChapter(problem.chapter)!;
  const siblings = listProblems(problem.chapter);
  const idx = siblings.findIndex((p) => p.slug === slug);
  const all = listProblems();
  const next = all[all.findIndex((p) => p.slug === slug) + 1];

  return (
    <Workspace
      problem={problem}
      chapter={{ slug: chapter.slug, title: chapter.title }}
      position={{ index: idx + 1, total: siblings.length }}
      next={next ? { slug: next.slug, title: next.title } : null}
    />
  );
}
