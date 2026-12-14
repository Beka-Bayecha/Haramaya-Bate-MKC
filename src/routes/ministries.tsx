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
import { Users, HeartHandshake, Images, Mic, CalendarDays } from "lucide-react";
import { resolveChurchImageUrl } from "@/lib/content";

export const Route = createFileRoute("/ministries")({
  head: () => pageMeta("ministries.title", "ministries.subtitle"),
  component: Page,
});

function Page() {
  const { t, field } = useI18n();
  const { ministries, leaders } = useSite();
  return (
    <>
      <PageHeader title={t("ministries.title")} subtitle={t("ministries.subtitle")} />
      <section className="container-page py-16">
        {ministries.length === 0 ? (
          <EmptyState icon={<HeartHandshake />} text={t("empty.ministries")} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ministries.map((m) => {
              const ministryLeader = leaders.find((leader) => leader.id === m.leader_id);
              return (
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
                    {ministryLeader && (
                      <p className="mt-1 text-sm font-medium text-brand">
                        {field(ministryLeader, "title")}
                      </p>
                    )}
                    {field(m, "description") ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {field(m, "description")}
                      </p>
                    ) : (
                      <Pending compact className="mt-3" />
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
