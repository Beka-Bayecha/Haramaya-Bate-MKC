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
import fellowship from "@/assets/fellowship.jpg.asset.json";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Church | Harayama Bate MKC Church" },
      { name: "description", content: "Get to know Harayama Bate MKC Church." },
      { property: "og:title", content: "About the Church | Harayama Bate MKC Church" },
      { property: "og:description", content: "Get to know Harayama Bate MKC Church." },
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
        title={t("about.title")}
        subtitle={t("about.subtitle")}
      />
      <section className="container-page grid gap-12 py-16 lg:grid-cols-2 lg:items-start">
        <div className="space-y-10">
          <div>
            <h2 className="text-2xl font-semibold">{t("about.introTitle")}</h2>
            <RichText k="about_intro" className="mt-4" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">{t("about.historyTitle")}</h2>
            <RichText k="about_history" className="mt-4" />
          </div>
        </div>
        <img
          src={fellowship.url}
          alt=""
          width={1472}
          height={1104}
          className="aspect-4/3 w-full rounded-3xl object-cover shadow-lift"
        />
      </section>
    </>
  );
}
