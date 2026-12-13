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

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Harayama Bate MKC Church" },
      { name: "description", content: "Photos from the life of Harayama Bate MKC Church." },
      { property: "og:title", content: "Gallery | Harayama Bate MKC Church" },
      { property: "og:description", content: "Photos from the life of Harayama Bate MKC Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t, field } = useI18n();
  const { gallery } = useSite();
  const photos = gallery.filter((g) => g.image_url);
  return (
    <>
      <PageHeader title={t("gallery.title")} subtitle={t("gallery.subtitle")} />
      <section className="container-page py-16">
        {photos.length === 0 ? (
          <EmptyState icon={<Images />} text={t("empty.gallery")} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((g) => (
              <figure key={g.id} className="group relative overflow-hidden rounded-2xl">
                <img
                  src={resolveChurchImageUrl(g.image_url) ?? ""}
                  alt={field(g, "title")}
                  loading="lazy"
                  className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/85 to-transparent px-4 pb-3 pt-10 text-sm font-medium text-navy-foreground">
                  {field(g, "title")}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
