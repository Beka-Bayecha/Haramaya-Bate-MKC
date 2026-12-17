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

export const Route = createFileRoute("/about")({
  head: () => pageMeta("about.title", "about.subtitle"),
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
          src="/images/mkc image .jpg"
          alt="Harayama Bate MKC Church building"
          width={3060}
          height={4080}
          className="w-full rounded-3xl object-cover object-center shadow-lift lg:sticky lg:top-24 lg:max-h-[70vh]"
        />
      </section>
    </>
  );
}
