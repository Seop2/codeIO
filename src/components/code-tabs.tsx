"use client";
import { useState } from "react";

/** 레슨에서 같은 코드를 JS·Java 두 언어로 나란히 보여준다. */
export function CodeTabs({ js, java }: { js: string; java: string }) {
  const [lang, setLang] = useState<"js" | "java">("js");
  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
      <div className="flex border-b border-zinc-200 bg-zinc-50 text-xs dark:border-zinc-800 dark:bg-zinc-900">
        {(["js", "java"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`px-4 py-2 font-medium ${lang === l ? "border-b-2 border-brand-500 text-zinc-900 dark:text-white" : "text-zinc-500"}`}
          >
            {l === "js" ? "JavaScript" : "Java"}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto bg-zinc-950 p-4 font-mono text-[13px] leading-relaxed text-zinc-100">
        <code>{(lang === "js" ? js : java).trim()}</code>
      </pre>
    </div>
  );
}
