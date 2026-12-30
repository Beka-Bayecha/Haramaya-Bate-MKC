import { useEffect, useRef, type ReactNode } from "react";
import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";
import { useSite } from "@/hooks/use-site";
import { Button } from "@/components/ui/button";

/** Fades content in when it scrolls into view. Use below the fold only. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset["shown"] = "true";
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Clearly marked slot for text the church has not provided yet. */
export function Pending({ className, compact }: { className?: string; compact?: boolean }) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-dashed border-input bg-muted/60 text-sm text-muted-foreground",
        compact ? "px-3 py-2" : "px-4 py-4",
        className,
      )}
    >
      <PenLine className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{t("common.pendingLabel")}</p>
        {!compact && <p className="mt-0.5">{t("common.pendingText")}</p>}
      </div>
    </div>
  );
}

/** Editable paragraph text for a content key, or a marked placeholder when empty. */
export function RichText({ k, className }: { k: string; className?: string }) {
  const { c } = useSite();
  const value = c(k);
  if (!value) return <Pending />;
  return (
    <div className={cn("space-y-4 text-base leading-relaxed text-muted-foreground", className)}>
      {value.split(/\n{2,}|\n/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

/** Editable one-item-per-line list for a content key. */
export function Lines({
  k,
  className,
  compact,
}: {
  k: string;
  className?: string;
  compact?: boolean;
}) {
  const { c } = useSite();
  const lines = c(k)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return <Pending compact={compact ?? false} />;
  return (
    <ul className={cn("space-y-1.5", className)}>
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-navy-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 size-[28rem] rounded-full border border-navy-foreground/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-16 size-[20rem] rounded-full border border-navy-foreground/10"
      />
      <div className="container-page relative pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32 md:pb-20">
        {eyebrow && <p className="eyebrow text-sky">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl">{title}</h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-base text-navy-muted sm:text-lg">{subtitle}</p>
        )}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-4", className)}>
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{title}</h2>
        {text && <p className="mt-3 text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-input bg-muted/50 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-secondary text-brand [&_svg]:size-5">
        {icon}
      </span>
      <p className="max-w-sm text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">{t("common.errorTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("common.errorText")}</p>
        <Button
          className="mt-6"
          size="pill"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          {t("common.tryAgain")}
        </Button>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-md text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-2 text-3xl font-semibold">{t("common.notFoundTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("common.notFoundText")}</p>
        <Button asChild className="mt-6" size="pill">
          <Link to="/">{t("common.backHome")}</Link>
        </Button>
      </div>
    </div>
  );
}

/** Label + control + translated error message. */
export function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string | undefined;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-baseline gap-2 text-sm font-medium">
        {label}
        {optional && (
          <span className="text-xs font-normal text-muted-foreground">
            ({t("common.optional")})
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
