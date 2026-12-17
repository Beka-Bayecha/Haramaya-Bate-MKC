import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { Lines } from "@/components/site/primitives";
import { toEmbedUrl } from "@/lib/content";
import { ExternalLink, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/live")({
  head: () => pageMeta("live.title", "live.subtitle"),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const { raw } = useSite();
  const meetUrl  = raw("google_meet_url");
  const streamUrl = raw("live_embed_url");
  const embed = toEmbedUrl(streamUrl);
  const hasMeet   = /^https?:\/\//.test(meetUrl);
  const hasStream = embed !== null;

  return (
    <>
      {/* Page header */}
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 size-[28rem] rounded-full border border-navy-foreground/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-16 size-[20rem] rounded-full border border-navy-foreground/10" />
        <div className="container-page relative py-16 sm:py-20">
          <p className="eyebrow text-sky">{t("home.liveEyebrow")}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{t("live.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-muted">{t("live.subtitle")}</p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-16 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">

          {/* ── Google Meet card ── */}
          <div className={`overflow-hidden rounded-3xl border ${hasMeet ? "border-brand/30 bg-brand/5" : "border-dashed border-muted-foreground/30 bg-muted/40"}`}>
            <div className="flex items-center gap-4 border-b border-inherit px-6 py-4">
              <span className={`grid size-10 place-items-center rounded-2xl ${hasMeet ? "bg-brand text-white" : "bg-muted text-muted-foreground"}`}>
                <Video className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold">{t("live.googleMeet")}</p>
                <p className="text-sm text-muted-foreground">{t("live.googleMeetDesc")}</p>
              </div>
            </div>
            <div className="px-6 py-5">
              {hasMeet ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button asChild size="pill" className="gap-2">
                    <a href={meetUrl} target="_blank" rel="noreferrer">
                      <span className="live-dot" aria-hidden="true" />
                      {t("live.joinMeeting")}
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                  <p className="text-xs text-muted-foreground break-all">{meetUrl}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">{t("live.meetingNotSet")}</p>
              )}
            </div>
          </div>

          {/* ── YouTube / Facebook stream ── */}
          {(hasStream || streamUrl) && (
            <div>
              {(hasMeet) && (
                <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {t("live.or")}
                </p>
              )}
              {hasStream ? (
                <iframe
                  src={embed!}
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
              {/^https?:\/\//.test(streamUrl) && (
                <a
                  href={streamUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                >
                  {t("live.openExternal")}
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          {/* Nothing set at all */}
          {!hasMeet && !hasStream && !streamUrl && (
            <div className="grid aspect-video place-items-center rounded-3xl bg-navy p-8 text-center text-navy-muted">
              {t("live.notSet")}
            </div>
          )}
        </div>

        {/* Schedule sidebar */}
        <aside className="rounded-3xl bg-secondary p-6">
          <h2 className="text-xl font-semibold">{t("live.schedule")}</h2>
          <Lines k="live_schedule" compact className="mt-4 text-muted-foreground" />
        </aside>
      </section>
    </>
  );
}
