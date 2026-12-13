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

export const Route = createFileRoute("/statement-of-faith")({
  head: () => ({
    meta: [
      { title: "Statement of Faith | Harayama Bate MKC Church" },
      { name: "description", content: "The beliefs that unite Harayama Bate MKC Church." },
      { property: "og:title", content: "Statement of Faith | Harayama Bate MKC Church" },
      { property: "og:description", content: "The beliefs that unite Harayama Bate MKC Church." },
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
        title={t("faith.title")}
        subtitle={t("faith.subtitle")}
      />
      <section className="container-page max-w-3xl space-y-8 py-16">
        <RichText k="faith_intro" />
        <Lines
          k="faith_body"
          className="space-y-3 [&>li]:rounded-2xl [&>li]:border [&>li]:bg-card [&>li]:px-5 [&>li]:py-4 [&>li]:shadow-soft"
        />
      </section>
    </>
  );
}
