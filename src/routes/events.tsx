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

export const Route = createFileRoute("/events")({
  head: () => pageMeta("events.title", "events.subtitle"),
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
            {events.map((e) => {
              const imageUrl = resolveChurchImageUrl(e.image_url);
              return (
                <article key={e.id} className="rounded-3xl border bg-card p-6 shadow-soft">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                      {formatDate(e.starts_at)}
                    </p>
                    {e.starts_at && (
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                        {(e.ends_at ?? e.starts_at) < new Date().toISOString()
                          ? "Completed"
                          : "Upcoming"}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-xl font-semibold">{field(e, "title")}</h2>
                  {e.location && <p className="mt-1 text-sm text-muted-foreground">{e.location}</p>}
                  <p className="mt-3 text-sm text-muted-foreground">{field(e, "description")}</p>
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt=""
                      loading="lazy"
                      className="mt-4 aspect-video w-full rounded-2xl object-cover"
                    />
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
