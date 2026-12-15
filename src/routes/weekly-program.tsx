import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { resolveChurchImageUrl } from "@/lib/content";
import type { Database } from "@/integrations/supabase/types";

type WeeklyProgram = Database["public"]["Tables"]["weekly_programs"]["Row"];

export const Route = createFileRoute("/weekly-program")({
  head: () => pageMeta("weeklyProgram.title", "weeklyProgram.subtitle"),
  component: Page,
});

// Canonical day order for sorting
const DAY_ORDER: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function dayOrder(day: string): number {
  return DAY_ORDER[day.toLowerCase()] ?? 99;
}

function Page() {
  const { t, field } = useI18n();
  const { weeklyPrograms } = useSite();

  // Group programs by day
  const grouped = weeklyPrograms
    .slice()
    .sort((a: WeeklyProgram, b: WeeklyProgram) => dayOrder(a.day_of_week) - dayOrder(b.day_of_week))
    .reduce<Record<string, WeeklyProgram[]>>((acc, prog: WeeklyProgram) => {
      const day = prog.day_of_week || "Other";
      const existing = acc[day];
      return { ...acc, [day]: existing ? [...existing, prog] : [prog] };
    }, {});

  const days = Object.keys(grouped);

  return (
    <>
      <PageHeader
        eyebrow={t("nav.community")}
        title={t("weeklyProgram.title")}
        subtitle={t("weeklyProgram.subtitle")}
      />

      <section className="container-page py-16">
        {weeklyPrograms.length === 0 ? (
          <EmptyState icon={<CalendarDays />} text={t("empty.weeklyPrograms")} />
        ) : (
          <div className="space-y-12">
            {days.map((day, di) => {
              const dayPrograms = grouped[day] ?? [];
              return (
                <Reveal key={day} delay={di * 80}>
                  <div>
                    {/* Day heading */}
                    <div className="mb-5 flex items-center gap-4">
                      <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-soft">
                        <CalendarDays className="size-6" />
                      </div>
                      <h2 className="text-2xl font-semibold capitalize">{day}</h2>
                      <div className="flex-1 border-t" />
                    </div>

                    {/* Programs for this day */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {dayPrograms.map((prog: WeeklyProgram, pi: number) => {
                        const imageUrl = resolveChurchImageUrl(prog.image_url);
                        return (
                          <Reveal key={prog.id} delay={pi * 40}>
                            <article className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-md">
                              {imageUrl && (
                                <img
                                  src={imageUrl}
                                  alt=""
                                  loading="lazy"
                                  className="aspect-video w-full object-cover"
                                />
                              )}

                              <div className="flex flex-1 flex-col gap-3 p-5">
                                <h3 className="text-base font-semibold leading-snug transition-colors group-hover:text-brand">
                                  {field(prog, "title")}
                                </h3>

                                {/* Time & location chips */}
                                <div className="flex flex-wrap gap-2">
                                  {prog.program_time && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                                      <Clock className="size-3 text-brand" aria-hidden="true" />
                                      {prog.program_time}
                                    </span>
                                  )}
                                  {prog.location && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                                      <MapPin className="size-3 text-brand" aria-hidden="true" />
                                      {prog.location}
                                    </span>
                                  )}
                                </div>

                                {field(prog, "description") && (
                                  <p className="text-sm leading-relaxed text-muted-foreground">
                                    {field(prog, "description")}
                                  </p>
                                )}
                              </div>
                            </article>
                          </Reveal>
                        );
                      })}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
