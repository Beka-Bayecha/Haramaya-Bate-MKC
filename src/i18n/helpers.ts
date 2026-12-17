import { en, type TKey } from "./en";
import { ao } from "./ao";
import { am } from "./am";
import { readLang, type Lang } from "@/lib/prefs";

const dictionaries = { en, ao, am } as const;

export type Localized = { en: string; ao: string; am: string };

export function selectLocalizedValue(value: Localized | undefined, lang: Lang): string {
  return (value?.[lang] ?? "").trim();
}

export function pageMeta(
  titleKey?: TKey,
  descriptionKey: TKey = "home.heroSubtitle",
  card: "summary" | "summary_large_image" = "summary",
) {
  const dict = dictionaries[readLang()];
  const title =
    titleKey === undefined
      ? "Harayama Bate MKC Church"
      : titleKey === "home.heroTitle"
        ? dict[titleKey]
        : `${dict[titleKey]} | Harayama Bate MKC Church`;
  const description = dict[descriptionKey];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: card },
    ],
  };
}
