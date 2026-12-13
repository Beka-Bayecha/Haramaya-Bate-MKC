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

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us | Harayama Bate MKC Church" },
      { name: "description", content: "Contact Harayama Bate MKC Church." },
      { property: "og:title", content: "Contact Us | Harayama Bate MKC Church" },
      { property: "og:description", content: "Contact Harayama Bate MKC Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const { c, raw } = useSite();
  const map = raw("map_embed_url");
  return (
    <>
      <PageHeader title={t("contact.title")} subtitle={t("contact.subtitle")} />
      <section className="container-page grid gap-10 py-16 lg:grid-cols-2">
        <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold">{t("contact.formTitle")}</h2>
          <MessageForm kind="contact" />
        </div>
        <div className="space-y-6">
          <dl className="space-y-5 rounded-3xl bg-secondary p-6 text-sm">
            <div>
              <dt className="font-semibold">{t("contact.address")}</dt>
              <dd className="mt-1 whitespace-pre-line text-muted-foreground">
                {c("address") || t("common.notProvided")}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{t("contact.phone")}</dt>
              <dd className="mt-1 text-muted-foreground">
                {raw("phone") || t("common.notProvided")}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{t("contact.email")}</dt>
              <dd className="mt-1 break-all text-muted-foreground">
                {raw("email") || t("common.notProvided")}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{t("home.serviceTimes")}</dt>
              <dd className="mt-2 text-muted-foreground">
                <Lines k="service_times" compact />
              </dd>
            </div>
          </dl>
          {/^https:\/\//.test(map) && (
            <iframe
              src={map}
              title={t("contact.findUs")}
              loading="lazy"
              className="aspect-video w-full rounded-3xl border"
            />
          )}
        </div>
      </section>
    </>
  );
}
