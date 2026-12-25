import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { PageHeader, EmptyState, Reveal } from "@/components/site/primitives";
import { Images, X, ChevronLeft, ChevronRight } from "lucide-react";
import { resolveChurchImageUrl } from "@/lib/content";

export const Route = createFileRoute("/gallery")({
  head: () => pageMeta("gallery.title", "gallery.subtitle"),
  component: Page,
});

function Page() {
  const { t, field } = useI18n();
  const { gallery } = useSite();
  const photos = gallery.filter((g) => g.image_url);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  function open(i: number) {
    setLightboxIndex(i);
  }
  function close() {
    setLightboxIndex(null);
  }
  function prev() {
    setLightboxIndex((i) => (i == null ? 0 : (i - 1 + photos.length) % photos.length));
  }
  function next() {
    setLightboxIndex((i) => (i == null ? 0 : (i + 1) % photos.length));
  }

  const active = lightboxIndex != null ? photos[lightboxIndex] : null;

  return (
    <>
      <PageHeader title={t("gallery.title")} subtitle={t("gallery.subtitle")} />

      <section className="container-page py-12 sm:py-16">
        {photos.length === 0 ? (
          <EmptyState icon={<Images />} text={t("empty.gallery")} />
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3">
            {photos.map((g, i) => (
              <Reveal key={g.id} delay={i * 40}>
                <figure
                  className="group relative cursor-pointer overflow-hidden rounded-xl sm:rounded-2xl"
                  onClick={() => open(i)}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${field(g, "title")}`}
                  onKeyDown={(e) => e.key === "Enter" && open(i)}
                >
                  {g.media_type === "video" ? (
                    <video
                      src={g.image_url ?? ""}
                      preload="metadata"
                      className="aspect-square w-full object-cover sm:aspect-[4/3]"
                    />
                  ) : (
                    <img
                      src={resolveChurchImageUrl(g.image_url) ?? ""}
                      alt={field(g, "title")}
                      loading="lazy"
                      className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:aspect-[4/3]"
                    />
                  )}

                  {/* Always-visible title bar */}
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/80 to-transparent px-3 pb-2 pt-6">
                    <p className="truncate text-xs font-medium text-white sm:text-sm">
                      {field(g, "title")}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2 sm:p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={field(active, "title")}
        >
          {/* Close */}
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-4 sm:top-4 sm:size-10"
          >
            <X className="size-5" />
          </button>

          {/* Prev */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous"
              className="absolute left-2 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-4 sm:size-10"
            >
              <ChevronLeft className="size-6" />
            </button>
          )}

          {/* Image */}
          <div
            className="flex max-h-[88vh] w-full max-w-4xl flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {active.media_type === "video" ? (
              <video
                src={active.image_url ?? ""}
                controls
                autoPlay
                className="max-h-[65vh] w-full rounded-xl object-contain sm:rounded-2xl"
              />
            ) : (
              <img
                src={resolveChurchImageUrl(active.image_url) ?? ""}
                alt={field(active, "title")}
                className="max-h-[65vh] w-full rounded-xl object-contain sm:rounded-2xl"
              />
            )}
            <div className="rounded-xl bg-white/10 px-4 py-3 text-white sm:rounded-2xl sm:px-5 sm:py-4">
              <p className="font-semibold">{field(active, "title")}</p>
              {field(active, "description") && (
                <p className="mt-1 text-sm leading-relaxed text-white/80">
                  {field(active, "description")}
                </p>
              )}
              <p className="mt-1.5 text-xs text-white/50">
                {(lightboxIndex ?? 0) + 1} / {photos.length}
              </p>
            </div>
          </div>

          {/* Next */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next"
              className="absolute right-2 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-4 sm:size-10"
            >
              <ChevronRight className="size-6" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
