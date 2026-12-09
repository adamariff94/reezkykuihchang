"use client";
import { useSyncExternalStore } from "react";
import { ui, type Lang } from "@/lib/i18n";

// Language choice lives in the browser only (BM by default).
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const getLang = (): Lang => (localStorage.getItem("lang") === "en" ? "en" : "bm");

function setLang(l: Lang) {
  localStorage.setItem("lang", l);
  document.documentElement.lang = l === "bm" ? "ms" : "en";
  listeners.forEach((f) => f());
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, getLang, () => "bm" as Lang);
  return { lang, setLang, t: ui[lang] };
}
