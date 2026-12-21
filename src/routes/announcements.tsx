import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { Megaphone, CalendarDays } from "lucide-react";
import { resolveChurchImageUrl } from "@/lib/content";

export const Route = createFileRoute("/announcements")({
  head: () => pageMeta("announcements.title", "announcements.subtitle"),
  component: Page,
});

function Page() {
  const { t, field, formatDate } = useI18n();
  const { announcements } = useSite();

  return (
    <>
      <PageHeader
        eyebrow={t("nav.community")}
        title={t("announcements.title")}
        subtitle={t("announcements.subtitle")}
      />

      <section className="container-page py-12 sm:py-16">
        {announcements.length === 0 ? (
          <EmptyState icon={<Megaphone />} text={t("empty.announcements")} />
        ) : (
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            {announcements.map((a, i) => {
              const imageUrl = resolveChurchImageUrl(a.image_url);
              return (
                <Reveal key={a.id} delay={i * 60}>
                  <article className="group relative flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-shadow hover:shadow-md">
                    {/* Accent bar */}
                    <div className="h-1 w-full bg-gradient-to-r from-brand/80 via-brand to-sky/80" />

                    <div className="flex flex-1 flex-col gap-4 p-6">
                      {/* Badge + date row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
                          <Megaphone className="size-3" aria-hidden="true" />
                          {t("nav.announcements")}
                        </span>
                        {a.published_at && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <CalendarDays className="size-3" aria-hidden="true" />
                            {formatDate(a.published_at)}
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl font-semibold leading-snug transition-colors group-hover:text-brand">
                        {field(a, "title")}
                      </h2>

                      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                        {field(a, "description")}
                      </p>

                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt=""
                          loading="lazy"
                          className="mt-2 aspect-video w-full rounded-2xl object-cover"
                        />
                      )}

                      {a.expires_at && (
                        <p className="text-xs text-muted-foreground">
                          Expires: {formatDate(a.expires_at)}
                        </p>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
