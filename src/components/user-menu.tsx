"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { signOut } from "@/app/actions/submissions";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { useApp } from "./providers";

export function UserMenu() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [pending, start] = useTransition();

  if (!isSupabaseConfigured) {
    return <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 dark:bg-zinc-900">게스트 모드</span>;
  }
  if (!authReady) return <span className="h-8 w-16" />;
  if (!user) {
    return (
      <Link href="/login" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900">
        로그인
      </Link>
    );
  }
  const meta = user.user_metadata as { avatar_url?: string; user_name?: string; full_name?: string };
  return (
    <div className="flex items-center gap-3 text-sm">
      {meta.avatar_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={meta.avatar_url} alt="" className="size-7 rounded-full" />
      )}
      <span className="hidden text-zinc-600 sm:inline dark:text-zinc-300">{meta.user_name ?? meta.full_name ?? user.email}</span>
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            await createClient()?.auth.signOut();
            await signOut();
            router.refresh();
          })
        }
        className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
      >
        로그아웃
      </button>
    </div>
  );
}
