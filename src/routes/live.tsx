import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { Lines } from "@/components/site/primitives";
import { toEmbedUrl } from "@/lib/content";
import { ExternalLink, Radio, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/live")({
  head: () => pageMeta("live.title", "live.subtitle"),
  component: Page,
});

function isGoogleMeet(url: string) {
  return /meet\.google\.com/i.test(url);
}

function Page() {
  const { t, field, formatDate } = useI18n();
  const { raw, liveSessions } = useSite();

  // Sessions sorted: live ones first, then by scheduled time
  const sessions = [...liveSessions].sort((a, b) => {
    if (a.is_live && !b.is_live) return -1;
    if (!a.is_live && b.is_live) return 1;
    return 0;
  });

  const liveNow = sessions.filter((s) => s.is_live);
  const upcoming = sessions.filter((s) => !s.is_live);

  // Legacy YouTube/Facebook embed from site_content
  const streamUrl = raw("live_embed_url");
  const embed = toEmbedUrl(streamUrl);

  return (
    <>
      {/* Page header */}
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 size-[28rem] rounded-full border border-navy-foreground/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-16 size-[20rem] rounded-full border border-navy-foreground/10"
        />
        <div className="container-page relative pt-24 pb-16 sm:pt-28 sm:pb-20">
          <p className="eyebrow text-sky">{t("home.liveEyebrow")}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{t("live.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-muted">{t("live.subtitle")}</p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-16 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          {/* ── LIVE NOW sessions ── */}
          {liveNow.length > 0 &&
            liveNow.map((session) => {
              const url = session.stream_url;
              const isMeet = isGoogleMeet(url);
              const embedUrl = !isMeet ? toEmbedUrl(url) : null;
              return (
                <div
                  key={session.id}
                  className="overflow-hidden rounded-3xl border-2 border-red-500 bg-red-500/5 shadow-lg shadow-red-500/10"
                >
                  {/* Live badge header */}
                  <div className="flex items-center gap-3 border-b border-red-500/20 bg-red-500/10 px-6 py-3">
                    <span className="flex items-center gap-2 rounded-full bg-red-500 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
                      <span className="size-2 animate-ping rounded-full bg-white" />
                      Live Now
                    </span>
                    <p className="font-semibold">{field(session, "title")}</p>
                  </div>
                  <div className="p-6 space-y-4">
                    {field(session, "description") && (
                      <p className="text-sm text-muted-foreground">
                        {field(session, "description")}
                      </p>
                    )}
                    {isMeet ? (
                      <div className="space-y-3">
                        <p className="flex items-center gap-2 text-sm font-medium">
                          <Video className="size-4 text-brand" />
                          {t("live.googleMeet")}
                        </p>
                        <Button asChild size="pill" className="gap-2">
                          <a href={url} target="_blank" rel="noreferrer">
                            <span className="live-dot" aria-hidden="true" />
                            {t("live.joinMeeting")}
                            <ExternalLink className="size-4" />
                          </a>
                        </Button>
                        <p className="text-xs text-muted-foreground break-all">{url}</p>
                      </div>
                    ) : embedUrl ? (
                      <>
                        <iframe
                          src={embedUrl}
                          title={field(session, "title")}
                          allow="autoplay; encrypted-media; picture-in-picture"
                          allowFullScreen
                          className="aspect-video w-full rounded-2xl border shadow-lift"
                        />
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                        >
                          {t("live.openExternal")} <ExternalLink className="size-3.5" />
                        </a>
                      </>
                    ) : (
                      <Button asChild size="pill" variant="outline">
                        <a href={url} target="_blank" rel="noreferrer">
                          {t("live.openExternal")} <ExternalLink className="ml-2 size-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}

          {/* ── UPCOMING sessions ── */}
          {upcoming.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">{t("events.upcoming")}</h2>
              {upcoming.map((session) => {
                const url = session.stream_url;
                const isMeet = isGoogleMeet(url);
                return (
                  <div
                    key={session.id}
                    className="overflow-hidden rounded-2xl border bg-card shadow-soft"
                  >
                    <div className="flex items-center gap-3 border-b bg-muted/30 px-5 py-3">
                      <span className="grid size-8 place-items-center rounded-xl bg-brand/10 text-brand">
                        <Radio className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{field(session, "title")}</p>
                        {session.scheduled_at && (
                          <p className="text-xs text-muted-foreground">
                            {formatDate(session.scheduled_at)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      {field(session, "description") && (
                        <p className="text-sm text-muted-foreground">
                          {field(session, "description")}
                        </p>
                      )}
                      <Button
                        asChild
                        size="sm"
                        variant={isMeet ? "default" : "outline"}
                        className="ml-auto gap-1.5"
                      >
                        <a href={url} target="_blank" rel="noreferrer">
                          {isMeet ? t("live.joinMeeting") : t("live.openExternal")}
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Legacy YouTube/Facebook embed ── */}
          {(embed || streamUrl) && (
            <div>
              {sessions.length > 0 && (
                <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {t("live.or")}
                </p>
              )}
              {embed ? (
                <iframe
                  src={embed}
                  title={t("live.title")}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="aspect-video w-full rounded-3xl border shadow-lift"
                />
              ) : (
                <div className="grid aspect-video place-items-center rounded-3xl bg-navy p-8 text-center text-navy-muted">
                  {t("live.notSet")}
                </div>
              )}
            </div>
          )}

          {/* Nothing at all */}
          {sessions.length === 0 && !embed && !streamUrl && (
            <div className="grid aspect-video place-items-center rounded-3xl bg-navy p-8 text-center text-navy-muted">
              {t("live.notSet")}
            </div>
          )}
        </div>

        {/* Schedule sidebar */}
        <aside className="rounded-3xl bg-secondary p-6">
          <h2 className="text-xl font-semibold">{t("live.schedule")}</h2>

          {upcoming.length > 0 ? (
            <div className="mt-4 space-y-4">
              {upcoming.slice(0, 3).map((session) => (
                <div key={session.id} className="rounded-lg border bg-background p-3">
                  <p className="font-medium text-sm">{field(session, "title")}</p>
                  {session.scheduled_at && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(session.scheduled_at)}
                    </p>
                  )}
                  {field(session, "description") && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                      {field(session, "description")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Lines k="live_schedule" compact className="mt-4 text-muted-foreground" />
          )}
        </aside>
      </section>
    </>
  );
}
