import { useEffect, useState } from "react";
import { BookOpen, Check, Copy, Sparkles, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { POPUP_VERSES } from "@/data/verses";

type VerseLang = "ao" | "am";

const LAST_KEY = "verse-popup-last";

/** The pop-up presents the scripture in the church's two local languages. */
const LANG_LABEL: Record<VerseLang, string> = {
  ao: "Afaan Oromoo",
  am: "አማርኛ",
};

const AMEN: Record<VerseLang, string> = { ao: "AMEEN!", am: "አሜን" };

/** Daily Verse pop-up: a random stored verse, offline, in Afaan Oromoo and Amharic. */
export function VersePopup() {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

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

  const shareText = shown.map((code) => `${verse.text[code]}\n— ${verse.ref[code]}`).join("\n\n");

  async function copyVerse() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={verse.ref[footerLang]}
      onClick={close}
    >
      {/* Modern frosted-glass scripture card centered on mobile and desktop. */}
      <div
        className="sheet-rise relative flex max-h-[70svh] w-full max-w-[23.5rem] flex-col overflow-hidden rounded-[1.75rem] border border-white/20 bg-navy/55 text-white shadow-[0_28px_80px_-16px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/10 backdrop-blur-2xl sm:max-h-[82vh] sm:max-w-[28rem] sm:rounded-[2rem]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Subtle ambient glass glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-sky/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 size-44 rounded-full bg-primary/30 blur-3xl"
        />

        {/* Luminous top hairline accent */}
        <div
          aria-hidden="true"
          className="relative h-[2px] w-full shrink-0 bg-gradient-to-r from-transparent via-sky to-transparent opacity-90"
        />

        {/* Header */}
        <div className="relative flex items-center gap-3 px-4 pb-3 pt-3.5 sm:px-5 sm:pb-3.5 sm:pt-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-white/20 bg-gradient-to-br from-white/20 to-white/5 text-sky shadow-inner sm:size-11">
            <BookOpen className="size-[18px] sm:size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-sky">
              <Sparkles className="size-3" aria-hidden="true" />
              Daily Verse
            </p>
            <p className="truncate font-display text-sm font-semibold text-white/95 sm:text-base">
              Haramaya Bate MKC
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-white/80 transition-all hover:scale-105 hover:bg-white/20 hover:text-white active:scale-95"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Verse bodies: modern quote cards for both Afaan Oromoo and Amharic */}
        <div className="relative flex-1 space-y-2.5 overflow-y-auto px-4 pb-3.5 sm:space-y-3 sm:px-5 sm:pb-4">
          {shown.map((code, i) => (
            <section
              key={code}
              className="hero-in relative overflow-hidden rounded-2xl border border-white/15 border-l-2 border-l-sky/80 bg-gradient-to-br from-white/10 via-black/15 to-black/25 px-3.5 py-3 shadow-sm backdrop-blur-md sm:px-4 sm:py-3.5"
              style={{ ["--hero-delay" as string]: `${120 + i * 120}ms` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky">
                  {LANG_LABEL[code]}
                </span>
                <p className="truncate text-[11px] font-medium text-white/80">{verse.ref[code]}</p>
              </div>
              <p
                lang={code}
                className={`mt-2 font-display text-[14px] text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] sm:mt-2.5 sm:text-[15.5px] ${
                  code === "am" ? "leading-[1.68]" : "leading-relaxed"
                }`}
              >
                {verse.text[code]}
              </p>
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="relative flex items-center gap-2.5 border-t border-white/15 bg-black/15 px-4 py-3 sm:px-5 sm:py-3.5">
          <button
            type="button"
            onClick={() => void copyVerse()}
            aria-label={copied ? "Copied" : "Copy verse"}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white/90 transition-all hover:bg-white/20 hover:text-white active:scale-95"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-sky" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={close}
            className="h-10 flex-1 rounded-full bg-gradient-to-r from-white via-white to-sky/90 px-6 text-xs font-bold tracking-wide text-navy shadow-[0_8px_24px_-6px_rgba(255,255,255,0.35)] transition-all hover:scale-[1.02] hover:brightness-105 active:scale-[0.98] sm:text-sm"
          >
            {AMEN[footerLang] ?? AMEN.ao}
          </button>
        </div>
      </div>
    </div>
  );
}
