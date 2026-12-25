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
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={verse.ref[footerLang]}
      onClick={close}
    >
      {/* Mobile: bottom sheet. Desktop: centered card. Default theme colors only. */}
      <div
        className="sheet-rise relative flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-[1.75rem] border bg-background text-foreground shadow-2xl sm:max-h-[85vh] sm:rounded-[2rem]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Grab handle (mobile sheet affordance) */}
        <div className="mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full bg-border" />

        {/* Header */}
        <div className="flex items-center gap-3 px-6 pb-3 pt-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-brand ring-1 ring-border">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold leading-tight tracking-tight">
              Daily Verse
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Verse bodies: both Afaan Oromoo and Amharic */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-5 pt-2">
          {shown.map((code, i) => (
            <section
              key={code}
              className="hero-in space-y-1.5"
              style={{ ["--hero-delay" as string]: `${180 + i * 140}ms` }}
            >
              <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand ring-1 ring-border">
                {LANG_LABEL[code]}
              </span>
              <p className="font-display text-lg leading-relaxed text-foreground sm:text-xl">
                {verse.text[code]}
              </p>
              <p className="text-xs font-medium text-muted-foreground">{verse.ref[code]}</p>
              {i < shown.length - 1 && <div className="mt-3 border-t border-dashed" />}
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t bg-muted/50 px-6 py-3 pb-safe">
          <button
            type="button"
            onClick={close}
            className="rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground shadow-md transition-transform hover:scale-[1.03]"
          >
            {AMEN[footerLang] ?? AMEN.ao}
          </button>
        </div>
      </div>
    </div>
  );
}
