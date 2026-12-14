// OAuth 콜백: 인증 코드를 세션으로 교환한다.
// https://supabase.com/docs/guides/auth/social-login/auth-github
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/learn";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/learn";

  const supabase = await createClient();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
