import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { Users, CalendarDays, User } from "lucide-react";
import { resolveChurchImageUrl, dateParts } from "@/lib/content";
import type { Database } from "@/integrations/supabase/types";

type CommunityPost = Database["public"]["Tables"]["community_posts"]["Row"];

export const Route = createFileRoute("/community-posts")({
  head: () => pageMeta("communityPosts.title", "communityPosts.subtitle"),
  component: Page,
});

function Page() {
  const { t, field, formatDate } = useI18n();
  const { communityPosts } = useSite();

  return (
    <>
      <PageHeader
        eyebrow={t("nav.community")}
        title={t("communityPosts.title")}
        subtitle={t("communityPosts.subtitle")}
      />

      <section className="container-page py-16">
        {communityPosts.length === 0 ? (
          <EmptyState icon={<Users />} text={t("empty.communityPosts")} />
        ) : (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {communityPosts.map((post: CommunityPost, i: number) => {
              const imageUrl = resolveChurchImageUrl(post.image_url);
              const parts = dateParts(post.posted_date);
              return (
                <Reveal key={post.id} delay={i * 50}>
                  <article className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lg">
                    {/* Cover image */}
                    {imageUrl ? (
                      <div className="relative overflow-hidden">
                        <img
                          src={imageUrl}
                          alt=""
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      </div>
                    ) : (
                      <div className="grid aspect-[16/9] place-items-center bg-gradient-to-br from-brand/10 to-sky/10 text-brand/40">
                        <Users className="size-14" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col gap-3 p-6">
                      {/* Meta: author + date */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {post.author && (
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <User className="size-3" aria-hidden="true" />
                            {post.author}
                          </span>
                        )}
                        {parts && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="size-3" aria-hidden="true" />
                            {formatDate(post.posted_date)}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-semibold leading-snug transition-colors group-hover:text-brand">
                        {field(post, "title")}
                      </h2>

                      <p className="flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-4">
                        {field(post, "description")}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
