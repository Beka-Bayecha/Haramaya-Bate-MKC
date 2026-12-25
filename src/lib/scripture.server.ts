import { POPUP_REFS, type ScriptureRef } from "@/data/verses";

/**
 * Server-only scripture retrieval for the welcome pop-up.
 *
 * Verse text is always read verbatim from the exact translations the church
 * selected — never paraphrased, never hand-typed:
 *
 *  - Afaan Oromoo: bible.com version 3202 (MacQul — Macaafa Qulqulluu)
 *      https://www.bible.com/versions/3202-macqul-macaafa-qulqulluu-afaan-oromoo
 *  - Amharic: bible.com version 3198 (አማ05 — አዲሱ መደበኛ ትርጉም, NASV)
 *      https://www.bible.com/versions/3198
 *  - English: bible-api.com, King James Version (public domain)
 *
 * bible.com rejects direct server requests, so its verse pages are read
 * through the r.jina.ai reader endpoint, which returns the page as plain
 * markdown. Each verse is fetched once per server process and cached.
 */

const OROMO_VERSION = "3202";
const AMHARIC_VERSION = "3198";

const READER_PREFIX = "https://r.jina.ai/https://www.bible.com/bible/";

export interface PopupScriptureVerse {
  ref: { en: string; ao: string; am: string };
  text: { en: string; ao: string; am: string };
}

const verseCache = new Map<string, Promise<string>>();
const kjvCache = new Map<string, Promise<string | null>>();

function passageUrl(ref: ScriptureRef): string {
  const range =
    ref.verseTo === ref.verseFrom
      ? `${ref.chapter}:${ref.verseFrom}`
      : `${ref.chapter}:${ref.verseFrom}-${ref.verseTo}`;
  return `${ref.usfm}.${range}`;
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      headers: { accept: "text/plain, text/markdown, */*" },
    });
    if (!response.ok) return null;
    return await response.text();
  } catch (error) {
    console.warn("scripture fetch failed", url, error);
    return null;
  }
}

/**
 * Extracts the verse paragraph from a bible.com reader page.
 * Layout (verified against both versions): after the heading line and the
 * "Share" label, the verse text stands alone until the first markdown link.
 */
function parseReaderVerse(markdown: string): string {
  const shareIndex = markdown.indexOf("\nShare");
  if (shareIndex < 0) return "";
  const afterShare = markdown.slice(shareIndex + "\nShare".length);
  const linkIndex = afterShare.indexOf("\n[");
  const chunk = (linkIndex >= 0 ? afterShare.slice(0, linkIndex) : afterShare).trim();
  if (!chunk) return "";
  const lines = chunk
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  let text = lines.join(" ");
  // Curly quotes wrap some translations' verses.
  text = text.replace(/^“+|”+$/g, "").trim();
  // Leading verse-number artifacts and trailing footnote markers.
  text = text
    .replace(/^[?\d\s]+/, "")
    .replace(/[\*!†‡\s]+$/, "")
    .trim();
  return text;
}

function loadBibleComVerse(version: string, ref: ScriptureRef): Promise<string> {
  const key = `${version}:${passageUrl(ref)}`;
  let cached = verseCache.get(key);
  if (!cached) {
    cached = (async () => {
      const url = `${READER_PREFIX}${version}/${passageUrl(ref)}`;
      let markdown = await fetchText(url);
      if (markdown == null || parseReaderVerse(markdown) === "") {
        // One retry after a short pause covers reader rate limits.
        await new Promise((resolve) => setTimeout(resolve, 2000));
        markdown = await fetchText(url);
      }
      return markdown ? parseReaderVerse(markdown) : "";
    })();
    verseCache.set(key, cached);
  }
  return cached;
}

function loadKjv(ref: ScriptureRef): Promise<string> {
  const key = passageUrl(ref);
  let cached = kjvCache.get(key);
  if (!cached) {
    cached = (async () => {
      const passage =
        ref.verseTo === ref.verseFrom
          ? `${ref.bookEn} ${ref.chapter}:${ref.verseFrom}`
          : `${ref.bookEn} ${ref.chapter}:${ref.verseFrom}-${ref.verseTo}`;
      const data = await fetchJson<{ text?: string }>(
        `https://bible-api.com/${encodeURIComponent(passage)}?translation=kjv`,
      );
      return (data?.text ?? "").replace(/^¶\s*/, "").trim() || null;
    })();
    kjvCache.set(key, cached);
  }
  return (async () => (await cached) ?? "")();
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch (error) {
    console.warn("scripture json fetch failed", url, error);
    return null;
  }
}

/** Runs tasks with limited concurrency so the reader endpoint is not flooded. */
async function mapLimited<T, R>(items: T[], limit: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await task(items[index]!);
    }
  });
  await Promise.all(workers);
  return results;
}

function referenceLabel(ref: ScriptureRef, bookName: string): string {
  const range =
    ref.verseTo === ref.verseFrom ? `${ref.verseFrom}` : `${ref.verseFrom}-${ref.verseTo}`;
  return `${bookName} ${ref.chapter}:${range}`;
}

/** The exact scripture for the fixed 20 pop-up verses, in all three languages. */
export async function loadPopupScripture(): Promise<PopupScriptureVerse[]> {
  return mapLimited(POPUP_REFS, 3, async (ref) => {
    const [aoText, amText, enText] = await Promise.all([
      loadBibleComVerse(OROMO_VERSION, ref),
      loadBibleComVerse(AMHARIC_VERSION, ref),
      loadKjv(ref),
    ]);
    return {
      ref: {
        en: referenceLabel(ref, ref.bookEn),
        ao: referenceLabel(ref, ref.bookEn),
        am: referenceLabel(ref, ref.bookAm),
      },
      text: { en: enText, ao: aoText, am: amText },
    } satisfies PopupScriptureVerse;
  });
}
