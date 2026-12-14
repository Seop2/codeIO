import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-mono text-5xl font-bold text-brand-600">404</p>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">찾는 페이지가 없어요.</p>
      <Link href="/learn" className="mt-6 text-sm text-brand-600 underline">학습 목록으로</Link>
    </main>
  );
}
