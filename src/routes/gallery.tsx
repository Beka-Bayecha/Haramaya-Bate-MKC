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

      <section className="container-page py-16">
        {photos.length === 0 ? (
          <EmptyState icon={<Images />} text={t("empty.gallery")} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((g, i) => (
              <Reveal key={g.id} delay={i * 40}>
                <figure
                  className="group relative cursor-pointer overflow-hidden rounded-2xl"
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
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <img
                      src={resolveChurchImageUrl(g.image_url) ?? ""}
                      alt={field(g, "title")}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}

                  {/* Overlay — always visible at bottom, full on hover */}
                  <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-navy/90 via-navy/60 to-transparent px-4 pb-4 pt-10 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <p className="font-semibold text-white">{field(g, "title")}</p>
                    {field(g, "description") && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-navy-muted">
                        {field(g, "description")}
                      </p>
                    )}
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sky">
                      <Images className="size-3" aria-hidden="true" /> Click to expand
                    </p>
                  </figcaption>

                  {/* Always-visible title bar at the very bottom */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/70 to-transparent px-4 pb-2 pt-6 transition-opacity duration-300 group-hover:opacity-0">
                    <p className="truncate text-sm font-medium text-white">{field(g, "title")}</p>
                  </div>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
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
            className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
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
              className="absolute left-4 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronLeft className="size-6" />
            </button>
          )}

          {/* Image */}
          <div
            className="flex max-h-[85vh] max-w-4xl flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {active.media_type === "video" ? (
              <video
                src={active.image_url ?? ""}
                controls
                autoPlay
                className="max-h-[70vh] w-full rounded-2xl object-contain"
              />
            ) : (
              <img
                src={resolveChurchImageUrl(active.image_url) ?? ""}
                alt={field(active, "title")}
                className="max-h-[70vh] w-full rounded-2xl object-contain"
              />
            )}
            <div className="rounded-2xl bg-white/10 px-5 py-4 text-white">
              <p className="font-semibold">{field(active, "title")}</p>
              {field(active, "description") && (
                <p className="mt-1 text-sm leading-relaxed text-white/80">
                  {field(active, "description")}
                </p>
              )}
              <p className="mt-2 text-xs text-white/50">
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
              className="absolute right-4 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronRight className="size-6" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
