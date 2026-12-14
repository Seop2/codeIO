import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { LoginButtons } from "./login-buttons";

export const metadata: Metadata = { title: "로그인" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, next } = await searchParams;
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-bold">
        <Logo /> 시작하기
      </h1>
      <p className="mt-2 text-sm text-zinc-500">로그인하면 진도와 제출 기록이 기기 간에 저장되고, Java 채점을 쓸 수 있어요.</p>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">로그인에 실패했어요. 다시 시도해 주세요.</p>}
      <LoginButtons next={typeof next === "string" ? next : "/learn"} />
    </main>
  );
}
