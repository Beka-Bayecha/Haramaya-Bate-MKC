import { useEffect, useState } from "react";
import { BookOpen, Sparkles, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { POPUP_VERSES } from "@/data/verses";

type VerseLang = "ao" | "am";

// Versioned so a deploy that changes the pop-up can show it once again even for
// visitors who dismissed the previous version earlier the same day.
const TODAY_KEY = "verse-popup-dismissed-v3";
const LAST_KEY = "verse-popup-last";

/** The pop-up presents the scripture in the church's two local languages. */
const LANG_LABEL: Record<VerseLang, string> = {
  ao: "Afaan Oromoo",
  am: "አማርኛ",
};

const AMEN: Record<VerseLang, string> = { ao: "Aameen", am: "አሜን" };

const DISMISS_TODAY: Record<VerseLang, string> = {
  ao: "Har'aa malee hin mul'isi",
  am: "ዛሬ እንዳይታይ",
};

const SOURCES: Record<VerseLang, string> = {
  ao: "Macaafa Qulqulluu (MacQul)",
  am: "አዲሱ መደበኛ ትርጉም (NASV)",
};

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Welcome scripture pop-up: a random stored verse, offline, in Afaan Oromoo and Amharic. */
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

  const uiLang: VerseLang = lang === "am" ? "am" : "ao";
  const order: VerseLang[] = uiLang === "am" ? ["am", "ao"] : ["ao", "am"];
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
      className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={verse.ref[uiLang]}
      onClick={() => close(false)}
    >
      <div
        className="hero-in relative flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-[2rem] bg-navy text-navy-foreground shadow-2xl ring-1 ring-white/10"
        style={{ ["--hero-delay" as string]: "0ms" }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Accent hairline */}
        <div className="h-1 w-full bg-gradient-to-r from-brand via-sky to-brand" />

        {/* Decorative glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 size-64 rounded-full bg-sky/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-16 size-72 rounded-full bg-brand/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-10 h-px bg-navy-foreground/10"
        />

        {/* Header */}
        <div className="relative flex items-center gap-3 px-6 pb-4 pt-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-sky text-white shadow-lg shadow-brand/30">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold leading-tight">
              {verse.ref[order[0] ?? "ao"]}
            </p>
            <p className="truncate text-[11px] font-medium uppercase tracking-[0.18em] text-sky">
              {verse.ref[order[1] ?? "am"]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => close(false)}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-navy-foreground transition-colors hover:bg-white/20"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Verse bodies: both local languages, visitor's language first */}
        <div className="relative flex-1 space-y-5 overflow-y-auto px-6 pb-6 pt-1">
          {blocks.map((code, i) => (
            <section
              key={code}
              className="hero-in space-y-2"
              style={{ ["--hero-delay" as string]: `${160 + i * 160}ms` }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-foreground/15 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sky">
                <Sparkles className="size-3" aria-hidden="true" />
                {LANG_LABEL[code]}
              </span>
              <p className="font-display text-lg leading-relaxed text-navy-foreground sm:text-xl">
                {verse.text[code]}
              </p>
              <p className="text-xs text-navy-muted">
                {verse.ref[code]} · {SOURCES[code]}
              </p>
              {i < blocks.length - 1 && (
                <div className="mt-3 border-t border-dashed border-navy-foreground/15" />
              )}
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-navy-foreground/10 bg-white/5 px-6 py-4">
          <button
            type="button"
            onClick={() => close(true)}
            className="text-xs font-medium text-navy-muted underline-offset-4 transition-colors hover:text-navy-foreground hover:underline"
          >
            {DISMISS_TODAY[uiLang] ?? DISMISS_TODAY.ao}
          </button>
          <button
            type="button"
            onClick={() => close(false)}
            className="rounded-full bg-gradient-to-r from-brand to-sky px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition-transform hover:scale-[1.03]"
          >
            {AMEN[uiLang] ?? AMEN.ao}
          </button>
        </div>
      </div>
    </div>
  );
}
