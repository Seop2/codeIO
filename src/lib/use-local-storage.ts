"use client";
// localStorage를 React 외부 저장소로 구독한다.
// 서버 렌더링 때는 null을 돌려줘 하이드레이션 불일치가 생기지 않는다.
// https://react.dev/reference/react/useSyncExternalStore
import { useCallback, useSyncExternalStore } from "react";

const EVENT = "codeio:storage";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb); // 다른 탭에서 바뀐 경우
  window.addEventListener(EVENT, cb); // 같은 탭에서 바뀐 경우
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function writeLocal(key: string, value: string | null) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  window.dispatchEvent(new Event(EVENT));
}

/** 문자열 그대로 저장한다. 값이 없으면 null */
export function useLocalStorage(key: string): [string | null, (v: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
  const set = useCallback((v: string | null) => writeLocal(key, v), [key]);
  return [value, set];
}
