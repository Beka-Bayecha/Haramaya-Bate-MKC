import { useEffect, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { POPUP_VERSES } from "@/data/verses";

type VerseLang = "en" | "ao" | "am";

// Versioned so a deploy that changes the pop-up can show it once again even for
// visitors who dismissed the previous version earlier the same day.
const TODAY_KEY = "verse-popup-dismissed-v2";
const LAST_KEY = "verse-popup-last";

/** Only the three UI languages appear, in the visitor's language first. */
const LANG_LABEL: Record<VerseLang, string> = {
  en: "English",
  ao: "Afaan Oromoo",
  am: "አማርኛ",
};

const AMEN: Record<VerseLang, string> = { en: "Amen", ao: "Aameen", am: "አሜን" };

const CLOSE: Record<VerseLang, string> = { en: "Close", ao: "Cufadhu", am: "ዝጋ" };

const DISMISS_TODAY: Record<VerseLang, string> = {
  en: "Don't show again today",
  ao: "Har'aa malee hin mul'isi",
  am: "ዛሬ እንዳይታይ",
};

const SOURCES: Record<VerseLang, string> = {
  en: "King James Version · Public Domain",
  ao: "Macaafa Qulqulluu (MacQul)",
  am: "አዲሱ መደበኛ ትርጉም (NASV)",
};

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Welcome scripture pop-up: a random verse of the stored 20, offline, in all three languages. */
export function VersePopup() {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);

  // Opens shortly after the site loads unless dismissed earlier today. The verse
  // changes on every open and avoids repeating the previously shown one.
  useEffect(() => {
    if (open) return;
    let storedToday: string | null = null;
    try {
      storedToday = localStorage.getItem(TODAY_KEY);
    } catch {
      // Private mode: show the pop-up for this visit only.
    }
    if (storedToday === todayStamp()) return;

    let lastIndex: number | null = null;
    try {
      const raw = localStorage.getItem(LAST_KEY);
      lastIndex = raw == null ? null : Number(raw);
    } catch {
      lastIndex = null;
    }
    const total = POPUP_VERSES.length;
    let index = Math.floor(Math.random() * total);
    if (total > 1 && index === lastIndex) {
      index = (index + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }
    try {
      localStorage.setItem(LAST_KEY, String(index));
    } catch {
      // Ignore storage failures; the verse still shows.
    }
    setPickedIndex(index);
    const timer = window.setTimeout(() => setOpen(true), 500);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open || pickedIndex == null) return null;

  const verse = POPUP_VERSES[pickedIndex] ?? null;
  if (!verse) return null;

  const uiLang = lang as VerseLang;
  const order: VerseLang[] =
    lang === "am" ? ["am", "en", "ao"] : lang === "ao" ? ["ao", "en", "am"] : ["en", "ao", "am"];
  const blocks = order.filter((code) => verse.text[code].trim() !== "");

  function close(forRestOfDay: boolean) {
    setOpen(false);
    if (forRestOfDay) {
      try {
        localStorage.setItem(TODAY_KEY, todayStamp());
      } catch {
        // Ignore: re-showing later is harmless.
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-navy/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={verse.ref.en}
      onClick={() => close(false)}
    >
      <div
        className="hero-in relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border bg-background text-foreground shadow-2xl"
        style={{ ["--hero-delay" as string]: "0ms" }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b bg-gradient-to-r from-brand/10 to-sky/10 px-5 py-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold leading-tight">{verse.ref.en}</p>
            <p className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">
              {verse.ref.am}
            </p>
          </div>
          <button
            type="button"
            onClick={() => close(false)}
            aria-label={CLOSE[uiLang] ?? CLOSE.en}
            className="grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-secondary"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Verse bodies: all three languages, visitor's language first */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {blocks.map((code, i) => (
            <section
              key={code}
              className="hero-in space-y-1.5"
              style={{ ["--hero-delay" as string]: `${160 + i * 140}ms` }}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
                {LANG_LABEL[code]}
              </p>
              <p className="font-display text-base leading-relaxed sm:text-lg">
                {verse.text[code]}
              </p>
              <p className="text-xs text-muted-foreground">
                {verse.ref[code]} · {SOURCES[code]}
              </p>
              {i < blocks.length - 1 && <div className="mt-2 border-t border-dashed" />}
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/40 px-5 py-3">
          <button
            type="button"
            onClick={() => close(true)}
            className="text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {DISMISS_TODAY[uiLang] ?? DISMISS_TODAY.en}
          </button>
          <button
            type="button"
            onClick={() => close(false)}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
          >
            {AMEN[uiLang] ?? AMEN.en}
          </button>
        </div>
      </div>
    </div>
  );
}
