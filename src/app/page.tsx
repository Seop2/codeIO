import Link from "next/link";
import { CHAPTERS, TRACK } from "@/content/chapters";
import { Logo } from "@/components/logo";

const STEPS = [
  { title: "개념 읽기", body: "짧은 설명과 JS·Java 예제 코드로 핵심만 익혀요." },
  { title: "바로 풀기", body: "개념마다 난이도 순으로 묶인 문제를 같은 화면에서 풀어요." },
  { title: "즉시 채점", body: "JavaScript는 브라우저에서, Java는 격리된 서버 샌드박스에서 채점해요." },
  { title: "다음 문제", body: "막히면 힌트를 열고, 풀면 진도가 저장돼 다음 문제로 이어져요." },
];

export default function Home() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-16">
        <p className="text-sm font-medium text-brand-600">{TRACK.title} 트랙</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          무엇부터 풀지 고민하지 말고,
          <br />
          개념 → 문제 → 채점을 한 화면에서.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          <Logo /> 는 코딩테스트를 준비하는 개발자를 위한 커리큘럼형 알고리즘 학습 사이트예요. JavaScript와 Java, 두 언어로 같은 문제를 풀어 볼 수 있어요.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/learn" className="rounded-lg bg-brand-600 px-5 py-2.5 font-medium text-white hover:bg-brand-700">
            첫 챕터 시작하기
          </Link>
          <Link href="/problems/temperature-gap" className="rounded-lg border border-zinc-300 px-5 py-2.5 font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900">
            문제 하나 바로 풀어보기
          </Link>
        </div>
      </section>

      <section className="border-y border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/40">
        <ol className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="font-mono text-sm text-brand-600">0{i + 1}</span>
              <h2 className="mt-1 font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-xl font-bold">8개 챕터로 입문에서 중급까지</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((c, i) => (
            <Link key={c.slug} href={`/learn/${c.slug}`} className="rounded-xl border border-zinc-200 p-4 hover:border-brand-500 dark:border-zinc-800">
              <span className="font-mono text-xs text-zinc-400">CH.{i + 1}</span>
              <h3 className="mt-1 font-semibold">{c.title}</h3>
              <p className="mt-1 text-sm text-zinc-500">{c.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
