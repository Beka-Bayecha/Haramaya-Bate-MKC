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
import { Users, HeartHandshake, Images, Mic, CalendarDays } from "lucide-react";

export const Route = createFileRoute("/sermons")({
  head: () => ({
    meta: [
      { title: "Sermons | Harayama Bate MKC Church" },
      { name: "description", content: "Sermons from Harayama Bate MKC Church." },
      { property: "og:title", content: "Sermons | Harayama Bate MKC Church" },
      { property: "og:description", content: "Sermons from Harayama Bate MKC Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t, field, formatDate } = useI18n();
  const { sermons } = useSite();
  return (
    <>
      <PageHeader title={t("sermons.title")} subtitle={t("sermons.subtitle")} />
      <section className="container-page py-16">
        {sermons.length === 0 ? (
          <EmptyState icon={<Mic />} text={t("empty.sermons")} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sermons.map((s) => (
              <article key={s.id} className="rounded-3xl border bg-card p-6 shadow-soft">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                  {formatDate(s.sermon_date)}
                </p>
                <h2 className="mt-2 text-xl font-semibold">{field(s, "title")}</h2>
                {s.speaker && <p className="mt-1 text-sm text-muted-foreground">{s.speaker}</p>}
                <p className="mt-3 text-sm text-muted-foreground">{field(s, "description")}</p>
                {s.video_url && /^https?:\/\//.test(s.video_url) && (
                  <a
                    href={s.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block text-sm font-semibold text-brand hover:underline"
                  >
                    {t("common.watch")}
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
