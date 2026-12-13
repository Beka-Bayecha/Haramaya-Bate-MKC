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

export const Route = createFileRoute("/giving")({
  head: () => ({
    meta: [
      { title: "Online Giving | Harayama Bate MKC Church" },
      {
        name: "description",
        content: "Ways to give tithes and offerings to Harayama Bate MKC Church.",
      },
      { property: "og:title", content: "Online Giving | Harayama Bate MKC Church" },
      {
        property: "og:description",
        content: "Ways to give tithes and offerings to Harayama Bate MKC Church.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Row({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  return (
    <div className="flex justify-between gap-4 border-b py-3 text-sm last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">
        {value || (
          <span className="font-normal text-muted-foreground">{t("common.notProvided")}</span>
        )}
      </dd>
    </div>
  );
}

function Page() {
  const { t } = useI18n();
  const { raw, c } = useSite();
  return (
    <>
      <PageHeader title={t("giving.title")} subtitle={t("giving.subtitle")} />
      <section className="container-page space-y-8 py-16">
        <RichText k="giving_intro" className="max-w-3xl" />
        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-3xl border bg-card p-8 shadow-soft">
            <h2 className="text-2xl font-semibold">{t("giving.bank")}</h2>
            <dl className="mt-4">
              <Row label={t("giving.bankName")} value={raw("bank_name")} />
              <Row label={t("giving.accountName")} value={raw("bank_account_name")} />
              <Row label={t("giving.accountNumber")} value={raw("bank_account_number")} />
            </dl>
          </article>
          <article className="rounded-3xl border bg-card p-8 shadow-soft">
            <h2 className="text-2xl font-semibold">{t("giving.mobile")}</h2>
            <dl className="mt-4">
              <Row label={t("giving.service")} value={raw("mobile_money_name")} />
              <Row label={t("giving.number")} value={raw("mobile_money_number")} />
            </dl>
          </article>
        </div>
        <div className="rounded-3xl bg-secondary p-6">
          <h2 className="text-lg font-semibold">{t("giving.cardTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("giving.cardSoon")}</p>
        </div>
        {c("giving_note") && (
          <p className="whitespace-pre-line text-sm text-muted-foreground">{c("giving_note")}</p>
        )}
      </section>
    </>
  );
}
