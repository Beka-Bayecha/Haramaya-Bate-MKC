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

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events and Conferences | Harayama Bate MKC Church" },
      {
        name: "description",
        content: "Upcoming events and conferences at Harayama Bate MKC Church.",
      },
      { property: "og:title", content: "Events and Conferences | Harayama Bate MKC Church" },
      {
        property: "og:description",
        content: "Upcoming events and conferences at Harayama Bate MKC Church.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t, field, formatDate } = useI18n();
  const { events } = useSite();
  return (
    <>
      <PageHeader title={t("events.title")} subtitle={t("events.subtitle")} />
      <section className="container-page py-16">
        {events.length === 0 ? (
          <EmptyState icon={<CalendarDays />} text={t("empty.events")} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {events.map((e) => (
              <article key={e.id} className="rounded-3xl border bg-card p-6 shadow-soft">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                  {formatDate(e.starts_at)}
                </p>
                <h2 className="mt-2 text-xl font-semibold">{field(e, "title")}</h2>
                {e.location && <p className="mt-1 text-sm text-muted-foreground">{e.location}</p>}
                <p className="mt-3 text-sm text-muted-foreground">{field(e, "description")}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
