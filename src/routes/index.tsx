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
  const { t, field, formatDate } = useI18n();
  const { c, ministries, events, sermons, announcements } = useSite();
  const now = Date.now();
  // Hero entrance timing: deterministic delays keep SSR and client markup identical.
  const heroTitle = c("hero_title") || t("home.heroTitle");
  const heroTitleWords = heroTitle.split(/\s+/).filter(Boolean).slice(0, 14);
  const subtitleDelay = 120 + heroTitleWords.length * 70 + 140;
  const buttonDelay = subtitleDelay + 160;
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
      <section className="hero-screen relative isolate flex items-center overflow-hidden bg-navy text-navy-foreground">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/hero-worship.jpg"
          aria-hidden="true"
          className="hero-zoom absolute inset-0 -z-10 size-full object-cover"
        >
          <source src="/videos/hero-background.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/70 via-navy/80 to-navy sm:bg-gradient-to-r sm:from-navy sm:via-navy/80 sm:to-navy/20" />
        <div className="container-page relative z-10 w-full pt-24 pb-16 sm:py-32 lg:py-40">
          {/* Badge-style eyebrow */}
          <span
            style={d(0)}
            className="hero-in inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-sky backdrop-blur-sm sm:text-xs"
          >
            <span className="live-dot" aria-hidden="true" />
            {t("home.eyebrow")}
          </span>

          {/* Headline: word-by-word rise with gradient sheen */}
          <h1 className="mt-5 max-w-3xl text-balance text-4xl font-semibold leading-[1.08] sm:mt-6 sm:text-6xl lg:text-7xl">
            {heroTitleWords.map((word, i) => (
              <span
                key={`${word}-${i}`}
                style={d(120 + i * 70)}
                className="hero-in inline-block bg-gradient-to-r from-white via-white to-sky bg-clip-text text-transparent"
              >
                {word}
                {i < heroTitleWords.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>

          {/* Subtitle */}
          <p
            style={d(subtitleDelay)}
            className="hero-in mt-5 max-w-xl text-base leading-relaxed text-navy-muted sm:mt-6 sm:text-lg"
          >
            {c("hero_subtitle") || t("home.heroSubtitle")}
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-wrap gap-3 sm:mt-9">
            <span style={d(buttonDelay)} className="hero-in inline-flex">
              <Button asChild variant="onDark" size="pillLg" className="text-sm sm:text-base">
                <Link to="/contact">
                  {t("home.ctaVisit")} <ArrowRight className="size-4" />
                </Link>
              </Button>
            </span>
            <span style={d(buttonDelay + 160)} className="hero-in inline-flex">
              <Button
                asChild
                variant="outlineOnDark"
                size="pillLg"
                className="text-sm sm:text-base"
              >
                <Link to="/live">
                  <span className="live-dot" aria-hidden="true" /> {t("home.ctaWatch")}
                </Link>
              </Button>
            </span>
          </div>
        </div>

        {/* Scroll cue */}
        <span
          style={d(1000)}
          className="hero-in absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-navy-muted sm:flex"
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
