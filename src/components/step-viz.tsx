"use client";
// 시각화 힌트: 배열·포인터·스택이 한 단계씩 어떻게 바뀌는지 보여준다.
// MDX에서 <StepViz steps={[...]} /> 로 쓴다.
import { useState } from "react";

export type VizStep = {
  cells: (number | string)[];
  /** 강조할 칸 인덱스 */
  highlight?: number[];
  /** 포인터 이름 → 인덱스 (예: { lo: 0, hi: 5 }) */
  pointers?: Record<string, number>;
  /** 칸 아래에 보조 배열(예: 누적 합)을 함께 보여줄 때 */
  below?: { label: string; cells: (number | string)[] };
  note: string;
};

export function StepViz({ title, steps }: { title?: string; steps: VizStep[] }) {
  const [i, setI] = useState(0);
  const step = steps[i];
  const width = Math.max(step.cells.length, step.below?.cells.length ?? 0);
  return (
    <figure className="not-prose my-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      {title && <figcaption className="mb-3 text-sm font-semibold">{title}</figcaption>}
      <div className="overflow-x-auto">
        <div className="inline-flex flex-col gap-1">
          <Row width={width}>
            {pad(step.cells, width).map((v, idx) => (
              <div
                key={idx}
                className={`grid h-11 place-items-center rounded-md border font-mono text-sm transition-colors ${
                  v === undefined
                    ? "border-transparent"
                    : step.highlight?.includes(idx)
                      ? "border-brand-500 bg-brand-100 text-brand-700 dark:bg-brand-700/30 dark:text-brand-100"
                      : "border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {v}
              </div>
            ))}
          </Row>
          <Row width={width}>
            {Array.from({ length: width }, (_, idx) => {
              const names = Object.entries(step.pointers ?? {}).filter(([, p]) => p === idx).map(([n]) => n);
              return (
                <div key={idx} className="h-5 text-center font-mono text-[11px] text-brand-600">
                  {names.length ? `↑${names.join(",")}` : ""}
                </div>
              );
            })}
          </Row>
          {step.below && (
            <Row width={width}>
              {pad(step.below.cells, width).map((v, idx) => (
                <div key={idx} className="grid h-9 place-items-center rounded-md bg-zinc-100 font-mono text-xs dark:bg-zinc-900">
                  {v}
                </div>
              ))}
            </Row>
          )}
        </div>
        {step.below && <p className="mt-1 text-xs text-zinc-500">아래 줄: {step.below.label}</p>}
      </div>
      <p className="mt-3 min-h-10 text-sm text-zinc-700 dark:text-zinc-300">{step.note}</p>
      <div className="mt-3 flex items-center gap-2 text-sm">
        <button onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} className="rounded-md border border-zinc-300 px-3 py-1 disabled:opacity-40 dark:border-zinc-700">
          이전
        </button>
        <button onClick={() => setI((x) => Math.min(steps.length - 1, x + 1))} disabled={i === steps.length - 1} className="rounded-md bg-zinc-900 px-3 py-1 text-white disabled:opacity-40 dark:bg-white dark:text-zinc-900">
          다음
        </button>
        <span className="ml-auto font-mono text-xs text-zinc-500">{i + 1} / {steps.length}</span>
      </div>
    </figure>
  );
}

const pad = <T,>(arr: T[], n: number): (T | undefined)[] => [...arr, ...Array(Math.max(0, n - arr.length)).fill(undefined)];

function Row({ width, children }: { width: number; children: React.ReactNode }) {
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${width}, 2.75rem)` }}>
      {children}
    </div>
  );
}
