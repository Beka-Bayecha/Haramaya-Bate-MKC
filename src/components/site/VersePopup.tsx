import { useEffect, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { POPUP_VERSES } from "@/data/verses";

type VerseLang = "ao" | "am";

const LAST_KEY = "verse-popup-last";

/** The pop-up presents the scripture in the church's two local languages. */
const LANG_LABEL: Record<VerseLang, string> = {
  ao: "Afaan Oromoo",
  am: "አማርኛ",
};

const AMEN: Record<VerseLang, string> = { ao: "Aameen", am: "አሜን" };

/** Daily Verse pop-up: a random stored verse, offline, in Afaan Oromoo and Amharic. */
export function VersePopup() {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);

  // Opens shortly after the site loads or refreshes, picking a fresh random
  // verse while avoiding repeating the previous one.
  useEffect(() => {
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
  }, []);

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

  // Always show both local languages (visitor's language first, Amharic always visible).
  const footerLang: VerseLang = lang === "am" ? "am" : "ao";
  const order: VerseLang[] = lang === "am" ? ["am", "ao"] : ["ao", "am"];
  const shown = order.filter((code) => verse.text[code].trim() !== "");

  function close() {
    setOpen(false);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-3.5 pb-5 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={verse.ref[footerLang]}
      onClick={close}
    >
      {/* Floating compact card on mobile (never full-screen) and centered modal on desktop. */}
      <div
        className="sheet-rise relative flex max-h-[64svh] w-full max-w-[23rem] flex-col overflow-hidden rounded-3xl border border-border/80 bg-background/95 text-foreground shadow-2xl ring-1 ring-black/5 backdrop-blur-md sm:max-h-[78vh] sm:max-w-md sm:rounded-[2rem]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top brand accent bar */}
        <div
          aria-hidden="true"
          className="h-1 w-full shrink-0 bg-gradient-to-r from-primary via-sky to-primary/70"
        />

        {/* Compact Header */}
        <div className="flex items-center gap-2.5 border-b border-border/60 bg-secondary/35 px-4 py-2.5 sm:gap-3 sm:px-5 sm:py-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-brand ring-1 ring-primary/15 sm:size-10 sm:rounded-2xl">
            <BookOpen className="size-4 sm:size-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold leading-tight tracking-tight sm:text-base">
              Daily Verse
            </p>
            <p className="text-[10px] font-medium text-muted-foreground sm:text-[11px]">
              Haramaya Bate MKC
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Verse bodies: compact, modern cards for both Afaan Oromoo and Amharic */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3 sm:space-y-3 sm:px-5 sm:py-4">
          {shown.map((code, i) => (
            <section
              key={code}
              className="hero-in rounded-2xl border border-border/60 bg-secondary/40 px-3.5 py-2.5 sm:px-4 sm:py-3"
              style={{ ["--hero-delay" as string]: `${140 + i * 120}ms` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-background px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand ring-1 ring-border">
                  {LANG_LABEL[code]}
                </span>
                <p className="text-[11px] font-semibold text-muted-foreground">{verse.ref[code]}</p>
              </div>
              <p className="mt-1.5 font-display text-[14px] leading-relaxed text-foreground sm:mt-2 sm:text-[16px]">
                {verse.text[code]}
              </p>
            </section>
          ))}
        </div>

        {/* Compact Footer */}
        <div className="flex items-center justify-end border-t border-border/60 bg-muted/40 px-4 py-2.5 pb-safe sm:px-5 sm:py-3">
          <button
            type="button"
            onClick={close}
            className="w-full rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.99] sm:w-auto sm:px-6 sm:text-sm"
          >
            {AMEN[footerLang] ?? AMEN.ao}
          </button>
        </div>
      </div>
    </div>
  );
}
