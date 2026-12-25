import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { Users, Mail, Phone } from "lucide-react";
import { resolveChurchImageUrl } from "@/lib/content";

export const Route = createFileRoute("/leadership")({
  head: () => pageMeta("leadership.title", "leadership.subtitle"),
  component: Page,
});

function Page() {
  const { t, field } = useI18n();
  const { leaders } = useSite();
  return (
    <>
      <PageHeader
        eyebrow={t("nav.about")}
        title={t("leadership.title")}
        subtitle={t("leadership.subtitle")}
      />
      <section className="container-page py-12 sm:py-16">
        {leaders.length === 0 ? (
          <EmptyState icon={<Users />} text={t("empty.leaders")} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {leaders.map((l, i) => (
              <Reveal key={l.id} delay={i * 50}>
                <article className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lg">
                  {/* Portrait */}
                  {l.image_url ? (
                    <div className="relative overflow-hidden">
                      <img
                        src={resolveChurchImageUrl(l.image_url) ?? ""}
                        alt=""
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    </div>
                  ) : (
                    <div className="grid aspect-square place-items-center bg-gradient-to-br from-brand/10 to-sky/10 text-brand/40">
                      <Users className="size-14" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-5">
                    <h2 className="text-sm font-semibold leading-snug sm:text-lg">
                      {field(l, "title")}
                    </h2>
                    {field(l, "role") && (
                      <p className="text-xs font-medium text-brand sm:text-sm">
                        {field(l, "role")}
                      </p>
                    )}
                    {field(l, "description") && (
                      <p className="mt-0.5 hidden text-sm leading-relaxed text-muted-foreground sm:block line-clamp-3">
                        {field(l, "description")}
                      </p>
                    )}

                    {/* Contact */}
                    {(l.phone || l.email) && (
                      <div className="mt-auto space-y-1.5 pt-3 border-t">
                        {l.phone && (
                          <a
                            href={`tel:${l.phone.replace(/\s+/g, "")}`}
                            className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-brand"
                          >
                            <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                            {l.phone}
                          </a>
                        )}
                        {l.email && (
                          <a
                            href={`mailto:${l.email}`}
                            className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-brand break-all"
                          >
                            <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                            {l.email}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
