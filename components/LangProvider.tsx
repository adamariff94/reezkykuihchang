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
let memoryLang: Lang = "bm"; // fallback when the browser blocks storage
const getLang = (): Lang => {
  try {
    return localStorage.getItem("lang") === "en" ? "en" : "bm";
  } catch {
    return memoryLang;
  }
};

function setLang(l: Lang) {
  memoryLang = l;
  try {
    localStorage.setItem("lang", l);
  } catch {}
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
