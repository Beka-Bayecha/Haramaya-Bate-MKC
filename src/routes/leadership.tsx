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

export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      { title: "Church Leadership | Harayama Bate MKC Church" },
      { name: "description", content: "The people who serve and lead Harayama Bate MKC Church." },
      { property: "og:title", content: "Church Leadership | Harayama Bate MKC Church" },
      {
        property: "og:description",
        content: "The people who serve and lead Harayama Bate MKC Church.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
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
      <section className="container-page py-16">
        {leaders.length === 0 ? (
          <EmptyState icon={<Users />} text={t("empty.leaders")} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leaders.map((l) => (
              <article
                key={l.id}
                className="overflow-hidden rounded-3xl border bg-card shadow-soft"
              >
                {l.image_url ? (
                  <img
                    src={resolveChurchImageUrl(l.image_url) ?? ""}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="grid aspect-square place-items-center bg-secondary text-brand">
                    <Users className="size-10" />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="text-lg font-semibold">{field(l, "title")}</h2>
                  <p className="text-sm font-medium text-brand">{field(l, "role")}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{field(l, "description")}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
