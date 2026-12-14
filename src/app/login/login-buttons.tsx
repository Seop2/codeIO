"use client";
import { useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

type Provider = "github" | "google";

export function LoginButtons({ next }: { next: string }) {
  const [loading, setLoading] = useState<Provider | null>(null);

  if (!isSupabaseConfigured) {
    return (
      <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
        Supabase 환경 변수가 설정되지 않아 게스트 모드로 동작 중입니다. README의 &quot;Supabase 설정&quot;을 참고하세요.
      </p>
    );
  }

  // https://supabase.com/docs/reference/javascript/auth-signinwithoauth
  const signIn = async (provider: Provider) => {
    setLoading(provider);
    const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    await createClient()!.auth.signInWithOAuth({ provider, options: { redirectTo } });
  };

  return (
    <div className="mt-8 flex flex-col gap-3">
      <button
        onClick={() => signIn("github")}
        disabled={loading !== null}
        className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60 dark:bg-white dark:text-zinc-900"
      >
        {loading === "github" ? "이동 중…" : "GitHub로 계속하기"}
      </button>
      <button
        onClick={() => signIn("google")}
        disabled={loading !== null}
        className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900"
      >
        {loading === "google" ? "이동 중…" : "Google로 계속하기"}
      </button>
    </div>
  );
}
