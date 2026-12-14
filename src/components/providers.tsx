"use client";
// 인증 상태와 진도를 클라이언트에서 관리한다.
// 페이지 자체는 정적으로 생성(SEO)하고, 사용자별 데이터만 브라우저에서 채우는 패턴이다.
import type { User } from "@supabase/supabase-js";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { getMyProgress, type ProgressMap } from "@/app/actions/submissions";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { useLocalStorage } from "@/lib/use-local-storage";

type Status = "attempted" | "solved";

type AppState = {
  user: User | null;
  authReady: boolean;
  progress: ProgressMap;
  markProgress: (slug: string, solved: boolean) => void;
};

const AppContext = createContext<AppState | null>(null);
const STORAGE_KEY = "codeio:progress";

function parse(raw: string | null): ProgressMap {
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const merge = (a: ProgressMap, b: ProgressMap): ProgressMap => {
  const out: ProgressMap = { ...a };
  for (const [k, v] of Object.entries(b)) if (out[k] !== "solved") out[k] = v as Status;
  return out;
};

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [serverProgress, setServerProgress] = useState<ProgressMap>({});
  const [localRaw, setLocalRaw] = useLocalStorage(STORAGE_KEY);

  // 로컬 진도(게스트도 이어서 학습)와 서버 진도(로그인 시)를 합친다.
  const localProgress = useMemo(() => parse(localRaw), [localRaw]);
  const progress = useMemo(() => merge(localProgress, serverProgress), [localProgress, serverProgress]);

  // 로그인 상태 구독
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  // 로그인하면 서버 진도를 가져온다
  useEffect(() => {
    if (!user) return;
    getMyProgress().then((server) => setServerProgress(server ?? {}));
  }, [user]);

  const markProgress = useCallback(
    (slug: string, solved: boolean) => {
      const current = parse(localStorage.getItem(STORAGE_KEY));
      if (current[slug] === "solved") return;
      setLocalRaw(JSON.stringify({ ...current, [slug]: solved ? "solved" : "attempted" }));
    },
    [setLocalRaw],
  );

  const value = useMemo(() => ({ user, authReady, progress, markProgress }), [user, authReady, progress, markProgress]);
  return <AppContext value={value}>{children}</AppContext>;
}

export function useApp() {
  const ctx = use(AppContext);
  if (!ctx) throw new Error("useApp은 <Providers> 안에서만 쓸 수 있어요.");
  return ctx;
}
