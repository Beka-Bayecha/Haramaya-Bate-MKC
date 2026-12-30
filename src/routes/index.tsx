import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock,
  HandCoins,
  HeartHandshake,
  MapPin,
  Megaphone,
  Mic,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { dateParts, resolveChurchImageUrl } from "@/lib/content";
import { EmptyState, Lines, Reveal, RichText, SectionHeading } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => pageMeta("home.heroTitle", "home.heroSubtitle", "summary_large_image"),
  component: Index,
});

function Index() {
  const { t, lang, field, formatDate } = useI18n();
  const { c, ministries, events, sermons, announcements } = useSite();
  const now = Date.now();
  // Hero entrance timing: deterministic delays keep SSR and client markup identical.
  const heroTitle = c("hero_title") || t("home.heroTitle");
  const heroTitleWords = heroTitle.split(/\s+/).filter(Boolean).slice(0, 14);
  const subtitleDelay = 100 + heroTitleWords.length * 60 + 100;
  const buttonDelay = subtitleDelay + 110;
  const serviceSummary = c("service_times")
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);
  const d = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;
  const upcoming = events
    .filter((e) => (dateParts(e.starts_at)?.ms ?? 0) >= now - 86_400_000)
    .slice(0, 3);
  const viewAll = (to: "/events" | "/sermons" | "/ministries") => (
    <Button asChild variant="link" className="px-0">
      <Link to={to}>
        {t("common.viewAll")} <ArrowRight />
      </Link>
    </Button>
  );

  return (
    <>
      <section className="hero-screen relative isolate flex flex-col justify-center overflow-hidden bg-navy text-navy-foreground">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/images/hero-worship.jpg"
          aria-hidden="true"
          className="absolute inset-0 -z-10 size-full object-cover object-center"
        >
          <source src="/videos/hero-background.mp4" type="video/mp4" />
        </video>
        {/* Light cinematic scrim keeps the full background video clearly visible while preserving text contrast */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/35 via-navy/20 to-navy/65" />
        <div className="container-page relative z-10 flex w-full flex-col items-center pt-20 pb-20 text-center sm:pt-32 sm:pb-24">
          {/* Eyebrow pill */}
          <span
            style={d(0)}
            className="hero-in inline-flex items-center gap-2 rounded-full border border-white/25 bg-navy/40 px-3.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky shadow-sm backdrop-blur-md sm:px-4 sm:py-1.5 sm:text-xs"
          >
            <span className="live-dot" aria-hidden="true" />
            {t("home.eyebrow")}
          </span>

          {/* Welcome + Church name headline */}
          <h1
            className={`mt-4 flex max-w-4xl flex-wrap justify-center gap-x-[0.26em] text-balance text-[1.7rem] font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] sm:mt-6 sm:text-4xl lg:text-[3.35rem] ${
              lang === "am" ? "leading-[1.3]" : "leading-[1.15]"
            }`}
          >
            {heroTitleWords.map((word, i) => (
              <span key={`${word}-${i}`} style={d(90 + i * 60)} className="hero-in inline-block">
                {word}
              </span>
            ))}
          </h1>

          {/* Concise subtitle */}
          <p
            style={d(subtitleDelay)}
            className="hero-in mt-3.5 max-w-md text-sm font-medium leading-relaxed text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:mt-5 sm:max-w-xl sm:text-lg"
          >
            {c("hero_subtitle") || t("home.heroSubtitle")}
          </p>

          {/* CTAs: clean full-width stack on mobile, inline pill pair on tablet+ */}
          <div className="mt-7 flex w-full max-w-[19rem] flex-col gap-2.5 sm:mt-9 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-3">
            <span style={d(buttonDelay)} className="hero-in flex w-full sm:inline-flex sm:w-auto">
              <Button
                asChild
                variant="onDark"
                size="pillLg"
                className="w-full text-sm shadow-lg shadow-black/25 sm:w-auto sm:text-base"
              >
                <Link to="/contact">
                  {t("home.ctaVisit")} <ArrowRight className="size-4" />
                </Link>
              </Button>
            </span>
            <span
              style={d(buttonDelay + 120)}
              className="hero-in flex w-full sm:inline-flex sm:w-auto"
            >
              <Button
                asChild
                variant="outlineOnDark"
                size="pillLg"
                className="w-full border-white/35 bg-navy/35 text-sm shadow-lg shadow-black/20 backdrop-blur-md sm:w-auto sm:text-base"
              >
                <Link to="/live">
                  <span className="live-dot" aria-hidden="true" /> {t("home.ctaWatch")}
                </Link>
              </Button>
            </span>
          </div>

          {/* Compact frosted-glass quick info chips */}
          <div
            style={d(buttonDelay + 220)}
            className="hero-in mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-10 sm:gap-2.5"
          >
            {serviceSummary && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-navy/40 px-3.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs">
                <Clock className="size-3 text-sky sm:size-3.5" aria-hidden="true" />
                {serviceSummary}
              </span>
            )}
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-navy/40 px-3.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-navy/60 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs"
            >
              <MapPin className="size-3 text-sky sm:size-3.5" aria-hidden="true" />
              {t("contact.locationFallback")}
            </Link>
          </div>
        </div>

        {/* Scroll cue */}
        <span
          style={d(900)}
          className="hero-in absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-white/75 sm:flex"
          aria-hidden="true"
        >
          <ChevronDown className="motion-safe:animate-bounce size-5" />
        </span>
      </section>

      <section className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <Reveal>
          <SectionHeading eyebrow={t("home.welcomeEyebrow")} title={t("home.welcomeTitle")} />
          <RichText k="welcome_body" className="mt-5" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-secondary p-4 sm:p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="size-4 text-brand" />
                {t("home.serviceTimes")}
              </p>
              <Lines k="service_times" compact className="mt-3 text-sm text-muted-foreground" />
            </div>
            <div className="rounded-2xl bg-secondary p-4 sm:p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="size-4 text-brand" />
                {t("home.location")}
              </p>
              <Lines k="address" compact className="mt-3 text-sm text-muted-foreground" />
            </div>
          </div>
          <Button asChild variant="link" className="mt-5 px-0">
            <Link to="/about">
              {t("common.learnMore")} <ArrowRight />
            </Link>
          </Button>
        </Reveal>
        <Reveal delay={120}>
          <img
            src="/images/choir.jpg"
            alt=""
            width={1472}
            height={1104}
            loading="lazy"
            className="aspect-4/3 w-full rounded-3xl object-cover shadow-lift"
          />
        </Reveal>
      </section>

      <section className="bg-muted py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow={t("home.ministriesEyebrow")}
            title={t("home.ministriesTitle")}
            text={t("home.ministriesText")}
            action={viewAll("/ministries")}
          />
          {ministries.length === 0 ? (
            <div className="mt-10">
              <EmptyState icon={<HeartHandshake />} text={t("empty.ministries")} />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {ministries.slice(0, 6).map((m, i) => (
                <Reveal key={m.id} delay={i * 60}>
                  <Link
                    to="/ministries"
                    className="group relative block overflow-hidden rounded-3xl shadow-soft"
                  >
                    {m.image_url && (
                      <img
                        src={resolveChurchImageUrl(m.image_url) ?? ""}
                        alt=""
                        loading="lazy"
                        className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/90 to-transparent px-5 pb-4 pt-14 font-display text-xl font-semibold text-navy-foreground">
                      {field(m, "title")}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow={t("home.eventsEyebrow")}
            title={t("home.eventsTitle")}
            action={viewAll("/events")}
          />
          <div className="mt-8 space-y-4">
            {upcoming.length === 0 ? (
              <EmptyState icon={<CalendarDays />} text={t("empty.events")} />
            ) : (
              upcoming.map((e) => (
                <article key={e.id} className="rounded-2xl border bg-card p-5 shadow-soft">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                    {formatDate(e.starts_at)}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">{field(e, "title")}</h3>
                  {e.location && <p className="text-sm text-muted-foreground">{e.location}</p>}
                </article>
              ))
            )}
          </div>
        </div>
        <div>
          <SectionHeading
            eyebrow={t("home.sermonsEyebrow")}
            title={t("home.sermonsTitle")}
            action={viewAll("/sermons")}
          />
          <div className="mt-8 space-y-4">
            {sermons.length === 0 ? (
              <EmptyState icon={<Mic />} text={t("empty.sermons")} />
            ) : (
              sermons.slice(0, 3).map((s) => (
                <article key={s.id} className="rounded-2xl border bg-card p-5 shadow-soft">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                    {formatDate(s.sermon_date)}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">{field(s, "title")}</h3>
                  {s.speaker && <p className="text-sm text-muted-foreground">{s.speaker}</p>}
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="bg-navy py-16 text-navy-foreground sm:py-20">
        <div className="container-page flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="eyebrow text-sky">{t("home.liveEyebrow")}</p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl lg:text-4xl">
              {t("home.liveTitle")}
            </h2>
            <p className="mt-3 text-navy-muted">{t("home.liveText")}</p>
          </div>
          <Button asChild variant="onDark" size="pillLg">
            <Link to="/live">
              <span className="live-dot" aria-hidden="true" /> {t("nav.live")}
            </Link>
          </Button>
        </div>
      </section>

      <section className="container-page grid gap-4 py-16 sm:gap-6 sm:py-20 md:grid-cols-2">
        <Reveal className="rounded-3xl bg-primary p-6 text-primary-foreground sm:p-10">
          <HandCoins className="size-7 sm:size-8" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">{t("home.givingTitle")}</h2>
          <p className="mt-2 opacity-90">{t("home.givingText")}</p>
          <Button asChild variant="onDark" size="pill" className="mt-5 sm:mt-6">
            <Link to="/giving">{t("home.giveNow")}</Link>
          </Button>
        </Reveal>
        <Reveal delay={100} className="rounded-3xl bg-secondary p-6 sm:p-10">
          <HeartHandshake className="size-7 text-brand sm:size-8" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">{t("home.prayerTitle")}</h2>
          <p className="mt-2 text-muted-foreground">{t("home.prayerText")}</p>
          <Button asChild size="pill" className="mt-5 sm:mt-6">
            <Link to="/prayer">{t("home.prayerCta")}</Link>
          </Button>
        </Reveal>
      </section>

      <section className="container-page pb-16 sm:pb-20">
        <SectionHeading title={t("home.announcements")} />
        <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 md:grid-cols-2">
          {announcements.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState icon={<Megaphone />} text={t("empty.announcements")} />
            </div>
          ) : (
            announcements.slice(0, 4).map((a) => (
              <article key={a.id} className="rounded-2xl border bg-card p-5 shadow-soft">
                <h3 className="text-lg font-semibold">{field(a, "title")}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{field(a, "description")}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}
