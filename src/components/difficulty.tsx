import type { Difficulty } from "@/lib/content/types";

const LABEL: Record<Difficulty, [string, string]> = {
  1: ["입문", "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"],
  2: ["기본", "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300"],
  3: ["응용", "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300"],
};

export function DifficultyBadge({ level }: { level: Difficulty }) {
  const [label, cls] = LABEL[level];
  return <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}
