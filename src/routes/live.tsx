import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { useSite } from "@/hooks/use-site";
import {
  PageHeader,
  RichText,
  Lines,
  EmptyState,
  Pending,
  Reveal,
} from "@/components/site/primitives";
import { toEmbedUrl } from "@/lib/content";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Streaming | Harayama Bate MKC Church" },
      { name: "description", content: "Join the services of Harayama Bate MKC Church online." },
      { property: "og:title", content: "Live Streaming | Harayama Bate MKC Church" },
      {
        property: "og:description",
        content: "Join the services of Harayama Bate MKC Church online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const { raw } = useSite();
  const link = raw("live_embed_url");
  const embed = toEmbedUrl(link);
  return (
    <>
      <PageHeader
        eyebrow={t("home.liveEyebrow")}
        title={t("live.title")}
        subtitle={t("live.subtitle")}
      />
      <section className="container-page grid gap-8 py-16 lg:grid-cols-[2fr_1fr]">
        <div>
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
          {/^https?:\/\//.test(link) && (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-sm font-semibold text-brand hover:underline"
            >
              {t("live.openExternal")}
            </a>
          )}
        </div>
        <aside className="rounded-3xl bg-secondary p-6">
          <h2 className="text-xl font-semibold">{t("live.schedule")}</h2>
          <Lines k="live_schedule" compact className="mt-4 text-muted-foreground" />
        </aside>
      </section>
    </>
  );
}
