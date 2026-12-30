import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { getPublishedPage } from "@/lib/pages.functions";
import { pageMeta } from "@/i18n/helpers";

export const Route = createFileRoute("/$slug")({
  loader: ({ params }) => getPublishedPage({ data: params.slug }),
  head: () => pageMeta("common.notFoundTitle", "common.notFoundText"),
  component: PublicContentPage,
});

function PublicContentPage() {
  const { lang } = useI18n();
  const page = Route.useLoaderData();

  if (!page) {
    return (
      <main className="container-page flex min-h-[65vh] flex-col items-center justify-center pt-28 pb-20 text-center">
        <h1 className="font-display text-4xl font-semibold">Page not found</h1>
        <Button asChild className="mt-6">
          <Link to="/">Return home</Link>
        </Button>
      </main>
    );
  }

  const dbLang = lang === "ao" ? "om" : lang;
  const title = page[`title_${dbLang}`] || page.title_en;
  const body = page[`body_${dbLang}`] || page.body_en;

  return (
    <main className="container-page min-h-[65vh] pt-28 pb-16 sm:pt-32 sm:pb-24">
      <article className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <div className="prose prose-slate mt-8 max-w-none whitespace-pre-wrap leading-8 dark:prose-invert">
          {body}
        </div>
      </article>
    </main>
  );
}
