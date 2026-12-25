import { POPUP_REFS, type ScriptureRef } from "@/data/verses";

/**
 * Server-only scripture retrieval. Verse text is always read verbatim from
 * open scripture sources; nothing is paraphrased or hand-typed.
 *
 * Sources:
 *  - Amharic  : EOTCOpenSource/bible-dataset, translation `am2000`
 *              (raw GitHub JSON per book: chapters[] -> verses{ "1": "..." })
 *  - Oromo    : same dataset, translation `oromiffa` (Macaafa Qulqulluu)
 *  - English  : bible-api.com King James Version (public domain)
 */

const DATASET_BASE =
  "https://raw.githubusercontent.com/EOTCOpenSource/bible-dataset/main/data";

interface DatasetBook {
  chapters?: Array<{
    chapter?: number;
    verses?: Record<string, string>;
  }>;
}

const bookCache = new Map<string, Promise<DatasetBook | null>>();
const kjvCache = new Map<string, Promise<string | null>>();

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch (error) {
    console.warn("scripture fetch failed", url, error);
    return null;
  }
}

function loadDatasetBook(version: string, bookFile: string): Promise<DatasetBook | null> {
  const key = `${version}/${bookFile}`;
  let cached = bookCache.get(key);
  if (!cached) {
    cached = fetchJson<DatasetBook>(`${DATASET_BASE}/${version}/${bookFile}.json`);
    bookCache.set(key, cached);
  }
  return cached;
}

function extractVerses(book: DatasetBook | null, ref: ScriptureRef): string {
  if (!book?.chapters) return "";
  const chapter = book.chapters.find((entry) => entry.chapter === ref.chapter);
  const verses = chapter?.verses;
  if (!verses) return "";
  const parts: string[] = [];
  for (let v = ref.verseFrom; v <= ref.verseTo; v++) {
    const text = (verses[String(v)] ?? "").trim();
    if (text) parts.push(text);
  }
  return parts.join(" ");
}

async function loadKjv(ref: ScriptureRef): Promise<string> {
  const passage =
    ref.verseTo === ref.verseFrom
      ? `${ref.bookEn} ${ref.chapter}:${ref.verseFrom}`
      : `${ref.bookEn} ${ref.chapter}:${ref.verseFrom}-${ref.verseTo}`;
  let cached = kjvCache.get(passage);
  if (!cached) {
    cached = (async () => {
      const data = await fetchJson<{ text?: string }>(
        `https://bible-api.com/${encodeURIComponent(passage)}?translation=kjv`,
      );
      return data?.text?.trim() ?? null;
    })();
    kjvCache.set(passage, cached);
  }
  return (await cached) ?? "";
}

export interface PopupScriptureVerse {
  ref: { en: string; ao: string; am: string };
  text: { en: string; ao: string; am: string };
}

function referenceLabel(ref: ScriptureRef, bookName: string): string {
  const range =
    ref.verseTo === ref.verseFrom ? `${ref.verseFrom}` : `${ref.verseFrom}-${ref.verseTo}`;
  return `${bookName} ${ref.chapter}:${range}`;
}

/** The exact scripture for the fixed 20 pop-up verses, in all three languages. */
export async function loadPopupScripture(): Promise<PopupScriptureVerse[]> {
  const verses = await Promise.all(
    POPUP_REFS.map(async (ref) => {
      // Load each dataset book once; identical books across verses share the cache.
      const [amBook, aoBook, kjvText] = await Promise.all([
        loadDatasetBook("am2000", ref.bookFile),
        loadDatasetBook("oromiffa", ref.bookFile),
        loadKjv(ref),
      ]);
      return {
        ref: {
          en: referenceLabel(ref, ref.bookEn),
          // The dataset catalog has no localized Oromo book names; the English
          // reference label identifies the passage for the Afaan Oromoo block.
          ao: referenceLabel(ref, ref.bookEn),
          am: referenceLabel(ref, ref.bookAm),
        },
        text: {
          en: kjvText,
          ao: extractVerses(aoBook, ref),
          am: extractVerses(amBook, ref),
        },
      } satisfies PopupScriptureVerse;
    }),
  );
  return verses;
}
