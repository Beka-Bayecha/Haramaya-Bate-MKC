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

export const Route = createFileRoute("/vision-mission")({
  head: () => ({
    meta: [
      { title: "Vision and Mission | Harayama Bate MKC Church" },
      {
        name: "description",
        content: "The vision, mission and values of Harayama Bate MKC Church.",
      },
      { property: "og:title", content: "Vision and Mission | Harayama Bate MKC Church" },
      {
        property: "og:description",
        content: "The vision, mission and values of Harayama Bate MKC Church.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader
        eyebrow={t("nav.about")}
        title={t("vision.title")}
        subtitle={t("vision.subtitle")}
      />
      <section className="container-page grid gap-6 py-16 md:grid-cols-2">
        <article className="rounded-3xl border bg-card p-8 shadow-soft">
          <h2 className="text-2xl font-semibold">{t("vision.vision")}</h2>
          <RichText k="vision_text" className="mt-4" />
        </article>
        <article className="rounded-3xl border bg-card p-8 shadow-soft">
          <h2 className="text-2xl font-semibold">{t("vision.mission")}</h2>
          <RichText k="mission_text" className="mt-4" />
        </article>
        <article className="rounded-3xl bg-secondary p-8 md:col-span-2">
          <h2 className="text-2xl font-semibold">{t("vision.values")}</h2>
          <Lines k="values_text" className="mt-4 grid gap-2 text-muted-foreground sm:grid-cols-2" />
        </article>
      </section>
    </>
  );
}
