import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import {
  PageHeader,
  RichText,
  Lines,
  EmptyState,
  Pending,
  Reveal,
} from "@/components/site/primitives";
import { Users, HeartHandshake, Images, Mic, CalendarDays } from "lucide-react";
import { resolveChurchImageUrl } from "@/lib/content";

export const Route = createFileRoute("/sermons")({
  head: () => pageMeta("sermons.title", "sermons.subtitle"),
  component: Page,
});

function Page() {
  const { t, field, formatDate } = useI18n();
  const { sermons } = useSite();
  return (
    <>
      <PageHeader title={t("sermons.title")} subtitle={t("sermons.subtitle")} />
      <section className="container-page py-12 sm:py-16">
        {sermons.length === 0 ? (
          <EmptyState icon={<Mic />} text={t("empty.sermons")} />
        ) : (
          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sermons.map((s) => {
              const imageUrl = resolveChurchImageUrl(s.image_url);
              return (
                <article
                  key={s.id}
                  className="rounded-2xl border bg-card p-5 shadow-soft sm:rounded-3xl sm:p-6"
                >
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt=""
                      loading="lazy"
                      className="mb-4 aspect-video w-full rounded-xl object-cover sm:mb-5 sm:rounded-2xl"
                    />
                  )}
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                    {formatDate(s.sermon_date)}
                  </p>
                  <h2 className="mt-1.5 text-lg font-semibold sm:text-xl">{field(s, "title")}</h2>
                  {s.speaker && <p className="mt-1 text-sm text-muted-foreground">{s.speaker}</p>}
                  {s.bible_reference && (
                    <p className="mt-1.5 text-sm font-medium">{s.bible_reference}</p>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                    {field(s, "description")}
                  </p>
                  {s.audio_url && (
                    <audio controls preload="none" className="mt-4 w-full">
                      <source src={s.audio_url} />
                    </audio>
                  )}
                  {s.video_url && /^https?:\/\//.test(s.video_url) && (
                    <a
                      href={s.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-semibold text-brand hover:underline"
                    >
                      {t("common.watch")}
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
