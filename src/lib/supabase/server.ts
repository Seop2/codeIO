import "server-only";
// https://supabase.com/docs/guides/auth/server-side/nextjs
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

export async function createClient() {
  if (!isSupabaseConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component에서는 쿠키를 쓸 수 없다. 세션 갱신은 브라우저 클라이언트가 맡는다.
        }
      },
    },
  });
}

/** 현재 로그인 사용자. getClaims()는 JWT 서명을 검증한다(getSession()은 검증하지 않음). */
export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: claims.sub,
    email: (claims.email as string | undefined) ?? null,
    name: (meta.user_name ?? meta.full_name ?? meta.name ?? claims.email ?? "학습자") as string,
    avatarUrl: (meta.avatar_url as string | undefined) ?? null,
  };
}
export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
