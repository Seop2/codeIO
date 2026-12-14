// Supabase 환경 변수가 없으면 게스트 모드(진도는 localStorage에만 저장)로 동작한다.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

/** Java 채점 사용 여부. 배포 환경에서는 채점 Worker를 연결한 뒤 NEXT_PUBLIC_JAVA_JUDGE=on 으로 켠다. 로컬 개발은 항상 켬(로컬 JDK). */
export const isJavaJudgeEnabled = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_JAVA_JUDGE === "on";
