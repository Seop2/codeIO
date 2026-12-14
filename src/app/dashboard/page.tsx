import type { Metadata } from "next";
import { CHAPTERS } from "@/content/chapters";
import { listProblems } from "@/lib/content/problems";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = { title: "내 진도" };

export default function DashboardPage() {
  const problems = listProblems().map(({ slug, title, chapter, difficulty }) => ({ slug, title, chapter, difficulty }));
  return <DashboardView chapters={CHAPTERS} problems={problems} />;
}
