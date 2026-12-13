import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { en, type TKey } from "./en";
import { om } from "./om";
import { am } from "./am";
import { saveLang, type Lang } from "@/lib/prefs";
import { dateParts } from "@/lib/content";

const dictionaries = { en, om, am } as const;

type Localized = { en: string; om: string; am: string };

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Interface text. */
  t: (key: TKey) => string;
  /** Picks the visitor's language from a `{ en, om, am }` value; falls back to any filled language. */
  pick: (value: Localized | undefined) => string;
  /** Picks `<field>_<lang>` from a database row. */
  field: (row: object, name: string) => string;
  /** "12 March 2026" with translated month names. */
  formatDate: (value: string | null | undefined) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((next: Lang) => {
    saveLang(next);
    setLangState(next);
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dict = dictionaries[lang];
    const pick = (v: Localized | undefined) => (v ? v[lang] || v.en || v.om || v.am : "").trim();
    return {
      lang,
      setLang,
      t: (key) => dict[key] ?? en[key],
      pick,
      field: (row, name) => {
        const r = row as Record<string, unknown>;
        const read = (l: Lang) => {
          const x = r[`${name}_${l}`];
          return typeof x === "string" ? x : "";
        };
        return pick({ en: read("en"), om: read("om"), am: read("am") });
      },
      formatDate: (v) => {
        const p = dateParts(v);
        if (!p) return "";
        return `${p.day} ${dict[`month.${p.monthIndex}` as TKey]} ${p.year}`;
      },
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
