import Link from "next/link";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="text-lg" aria-label="codeIO 홈">
          <Logo />
        </Link>
        <nav className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
          <Link href="/learn" className="hover:text-zinc-900 dark:hover:text-white">학습</Link>
          <Link href="/dashboard" className="hover:text-zinc-900 dark:hover:text-white">내 진도</Link>
        </nav>
        <div className="ml-auto">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
