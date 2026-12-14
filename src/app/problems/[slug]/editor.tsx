"use client";
// CodeMirror 6 React 래퍼: https://github.com/uiwjs/react-codemirror , 공식 문서: https://codemirror.net/docs/
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import CodeMirror from "@uiw/react-codemirror";
import { useMemo, useSyncExternalStore } from "react";
import type { Language } from "@/lib/judge/types";

const subscribe = (cb: () => void) => {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export default function Editor({ value, onChange, language }: { value: string; onChange: (v: string) => void; language: Language }) {
  const dark = useSyncExternalStore(subscribe, () => matchMedia("(prefers-color-scheme: dark)").matches, () => false);
  const extensions = useMemo(() => [language === "java" ? java() : javascript()], [language]);
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      theme={dark ? "dark" : "light"}
      height="100%"
      basicSetup={{ tabSize: language === "java" ? 4 : 2, foldGutter: false }}
      aria-label="코드 에디터"
    />
  );
}
