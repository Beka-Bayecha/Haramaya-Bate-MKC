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
import { resolveChurchImageUrl } from "@/lib/content";

export const Route = createFileRoute("/ministries")({
  head: () => ({
    meta: [
      { title: "Ministries | Harayama Bate MKC Church" },
      { name: "description", content: "Ministries of Harayama Bate MKC Church." },
      { property: "og:title", content: "Ministries | Harayama Bate MKC Church" },
      { property: "og:description", content: "Ministries of Harayama Bate MKC Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t, field } = useI18n();
  const { ministries } = useSite();
  return (
    <>
      <PageHeader title={t("ministries.title")} subtitle={t("ministries.subtitle")} />
      <section className="container-page py-16">
        {ministries.length === 0 ? (
          <EmptyState icon={<HeartHandshake />} text={t("empty.ministries")} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ministries.map((m) => (
              <article
                key={m.id}
                className="group overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
              >
                {m.image_url && (
                  <div className="overflow-hidden">
                    <img
                      src={resolveChurchImageUrl(m.image_url) ?? ""}
                      alt=""
                      loading="lazy"
                      className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-6">
                  <h2 className="text-xl font-semibold">{field(m, "title")}</h2>
                  {field(m, "description") ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {field(m, "description")}
                    </p>
                  ) : (
                    <Pending compact className="mt-3" />
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
