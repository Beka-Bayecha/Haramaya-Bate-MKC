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
import { MessageForm } from "@/components/site/MessageForm";
import prayerImg from "@/assets/prayer.jpg.asset.json";

export const Route = createFileRoute("/prayer")({
  head: () => ({
    meta: [
      { title: "Prayer Requests | Harayama Bate MKC Church" },
      { name: "description", content: "Send a prayer request to Harayama Bate MKC Church." },
      { property: "og:title", content: "Prayer Requests | Harayama Bate MKC Church" },
      { property: "og:description", content: "Send a prayer request to Harayama Bate MKC Church." },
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
      <PageHeader title={t("prayer.title")} subtitle={t("prayer.subtitle")} />
      <section className="container-page grid gap-10 py-16 lg:grid-cols-2">
        <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold">{t("prayer.formTitle")}</h2>
          <MessageForm kind="prayer" />
        </div>
        <img
          src={prayerImg.url}
          alt=""
          width={1472}
          height={1104}
          loading="lazy"
          className="hidden aspect-4/3 w-full rounded-3xl object-cover shadow-lift lg:block"
        />
      </section>
    </>
  );
}
