"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type SingleWordTab = "senses" | "translations" | "reviews";
export type SingleWordLang = "English" | "Korean";

const VALID_TABS: SingleWordTab[] = ["senses", "translations", "reviews"];
const VALID_LANGS: SingleWordLang[] = ["English", "Korean"];

function readParam(
  searchParams: URLSearchParams,
  key: string,
  valid: string[],
  fallback: string,
): string {
  const value = searchParams.get(key);
  if (!value) return fallback;
  // Match case-insensitively so a hand-written ?lang=korean cannot silently
  // fall back to English, then return the canonical spelling.
  return valid.find((item) => item.toLowerCase() === value.toLowerCase()) ?? fallback;
}

export function useSingleWordView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tab = readParam(searchParams, "tab", VALID_TABS, "senses");
  const lang = readParam(searchParams, "lang", VALID_LANGS, "English");

  const updateParams = (updates: Record<string, string>) => {
    const current = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      current.set(key, value);
    }
    router.replace(`${pathname}?${current.toString()}`);
  };

  const setTab = (next: SingleWordTab) => updateParams({ tab: next });
  const setLang = (next: SingleWordLang) => updateParams({ lang: next });

  return {
    tab: tab as SingleWordTab,
    lang: lang as SingleWordLang,
    setTab,
    setLang,
  };
}
