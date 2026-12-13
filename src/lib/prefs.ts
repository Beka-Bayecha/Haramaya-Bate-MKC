import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

export const LANGS = ["en", "om", "am"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_COOKIE = "site_lang";

function parseLang(cookie: string): Lang {
  const match = cookie.match(/(?:^|;\s*)site_lang=(en|om|am)/);
  const value = match?.[1];
  return value === "om" || value === "am" ? value : "en";
}

/** Reads the visitor's saved language on the server (request cookie) and in the browser. */
export const readLang = createIsomorphicFn()
  .server((): Lang => parseLang(getRequestHeader("cookie") ?? ""))
  .client((): Lang => parseLang(document.cookie));

export function saveLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = lang;
}
