import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  HandCoins,
  HeartHandshake,
  MapPin,
  Megaphone,
  Mic,
} from "lucide-react";
import hero from "@/assets/hero-worship.jpg.asset.json";
import choir from "@/assets/choir.jpg.asset.json";
import { useI18n } from "@/i18n";
import { useSite } from "@/hooks/use-site";
import { dateParts } from "@/lib/content";
import { EmptyState, Lines, Reveal, RichText, SectionHeading } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Harayama Bate MKC Church | Masarata Kristoos Church" },
      {
        name: "description",
        content:
          "Welcome to Harayama Bate MKC Church: worship, sermons, live stream, events, ministries and giving.",
      },
      { property: "og:title", content: "Harayama Bate MKC Church" },
      {
        property: "og:description",
        content: "Worship, sermons, live stream, events, ministries and giving.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t, field, formatDate } = useI18n();
  const { c, ministries, events, sermons, announcements } = useSite();
  const now = Date.now();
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
      <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
        <img
          src={hero.url}
          alt=""
          width={1792}
          height={1008}
          fetchPriority="high"
          className="hero-zoom absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/80 to-navy/20" />
        <div className="container-page py-24 sm:py-32 lg:py-40">
          <p className="eyebrow text-sky">{t("home.eyebrow")}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">
            {c("hero_title") || t("home.heroTitle")}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-navy-muted">
            {c("hero_subtitle") || t("home.heroSubtitle")}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild variant="onDark" size="pillLg">
              <Link to="/contact">{t("home.ctaVisit")}</Link>
            </Button>
            <Button asChild variant="outlineOnDark" size="pillLg">
              <Link to="/live">
                <span className="live-dot" aria-hidden="true" /> {t("home.ctaWatch")}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-12 py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <Reveal>
          <SectionHeading eyebrow={t("home.welcomeEyebrow")} title={t("home.welcomeTitle")} />
          <RichText k="welcome_body" className="mt-6" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-secondary p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="size-4 text-brand" />
                {t("home.serviceTimes")}
              </p>
              <Lines k="service_times" compact className="mt-3 text-sm text-muted-foreground" />
            </div>
            <div className="rounded-2xl bg-secondary p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="size-4 text-brand" />
                {t("home.location")}
              </p>
              <Lines k="address" compact className="mt-3 text-sm text-muted-foreground" />
            </div>
          </div>
          <Button asChild variant="link" className="mt-6 px-0">
            <Link to="/about">
              {t("common.learnMore")} <ArrowRight />
            </Link>
          </Button>
        </Reveal>
        <Reveal delay={120}>
          <img
            src={choir.url}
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
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ministries.slice(0, 6).map((m, i) => (
                <Reveal key={m.id} delay={i * 60}>
                  <Link
                    to="/ministries"
                    className="group relative block overflow-hidden rounded-3xl shadow-soft"
                  >
                    {m.image_url && (
                      <img
                        src={m.image_url}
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

      <section className="container-page grid gap-14 py-20 lg:grid-cols-2">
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

      <section className="bg-navy py-20 text-navy-foreground">
        <div className="container-page flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="eyebrow text-sky">{t("home.liveEyebrow")}</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("home.liveTitle")}</h2>
            <p className="mt-3 text-navy-muted">{t("home.liveText")}</p>
          </div>
          <Button asChild variant="onDark" size="pillLg">
            <Link to="/live">
              <span className="live-dot" aria-hidden="true" /> {t("nav.live")}
            </Link>
          </Button>
        </div>
      </section>

      <section className="container-page grid gap-6 py-20 md:grid-cols-2">
        <Reveal className="rounded-3xl bg-primary p-8 text-primary-foreground sm:p-10">
          <HandCoins className="size-8" aria-hidden="true" />
          <h2 className="mt-4 text-3xl font-semibold">{t("home.givingTitle")}</h2>
          <p className="mt-2 opacity-90">{t("home.givingText")}</p>
          <Button asChild variant="onDark" size="pill" className="mt-6">
            <Link to="/giving">{t("home.giveNow")}</Link>
          </Button>
        </Reveal>
        <Reveal delay={100} className="rounded-3xl bg-secondary p-8 sm:p-10">
          <HeartHandshake className="size-8 text-brand" aria-hidden="true" />
          <h2 className="mt-4 text-3xl font-semibold">{t("home.prayerTitle")}</h2>
          <p className="mt-2 text-muted-foreground">{t("home.prayerText")}</p>
          <Button asChild size="pill" className="mt-6">
            <Link to="/prayer">{t("home.prayerCta")}</Link>
          </Button>
        </Reveal>
      </section>

      <section className="container-page pb-20">
        <SectionHeading title={t("home.announcements")} />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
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
