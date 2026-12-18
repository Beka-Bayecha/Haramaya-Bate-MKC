import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/i18n/helpers";
import { useSite } from "@/hooks/use-site";
import { resolveChurchMap } from "@/lib/content";
import { Lines, PageHeader, Reveal, SectionHeading } from "@/components/site/primitives";
import { MessageForm } from "@/components/site/MessageForm";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/contact")({
  head: () => pageMeta("contact.title", "contact.subtitle"),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const { c, raw } = useSite();
  const [layer, setLayer] = useState<"map" | "satellite">("map");
  const [copied, setCopied] = useState(false);

  const rawAddress = c("address") || raw("address");
  const isUrlAddress = /^https?:\/\//i.test(rawAddress.trim());
  const displayAddress = !rawAddress || isUrlAddress ? t("contact.locationFallback") : rawAddress;

  const mapInfo = resolveChurchMap(raw("map_embed_url"), rawAddress);
  const iframeSrc =
    layer === "satellite" && mapInfo.supportsLayerToggle
      ? mapInfo.embedSatelliteUrl
      : mapInfo.embedMapUrl;

  const phone = raw("phone");
  const email = raw("email");
  const churchName = c("church_name") || "Harayama Bate MKC Church";

  async function copyCoordinates() {
    try {
      await navigator.clipboard.writeText(`${mapInfo.lat}, ${mapInfo.lng}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <>
      <PageHeader title={t("contact.title")} subtitle={t("contact.subtitle")} />

      <section className="container-page grid gap-10 py-16 lg:grid-cols-2 lg:items-start">
        <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold">{t("contact.formTitle")}</h2>
          <MessageForm kind="contact" />
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-brand">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">{t("contact.address")}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                  {displayAddress}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    asChild
                    size="sm"
                    variant="secondary"
                    className="h-8 rounded-full px-3.5 text-xs"
                  >
                    <a href={mapInfo.directionsUrl} target="_blank" rel="noreferrer">
                      <Navigation className="size-3.5" aria-hidden="true" />
                      {t("contact.getDirections")}
                    </a>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="h-8 rounded-full px-3.5 text-xs"
                  >
                    <a href={mapInfo.externalUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      {t("contact.openInMaps")}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border bg-card p-5 shadow-soft">
              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-brand">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{t("contact.phone")}</h3>
                  {phone ? (
                    <a
                      href={`tel:${phone.replace(/\s+/g, "")}`}
                      className="mt-1 block text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {phone}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">{t("common.notProvided")}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border bg-card p-5 shadow-soft">
              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-brand">
                  <Mail className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{t("contact.email")}</h3>
                  {email ? (
                    <a
                      href={`mailto:${email}`}
                      className="mt-1 block break-all text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {email}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">{t("common.notProvided")}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border bg-secondary/70 p-6">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-background text-brand shadow-soft">
                <Clock className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">{t("home.serviceTimes")}</h3>
                <Lines k="service_times" compact className="mt-2 text-sm text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/50 py-16 sm:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow={t("contact.mapEyebrow")}
              title={t("contact.mapTitle")}
              text={t("contact.mapSubtitle")}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {mapInfo.supportsLayerToggle && (
                    <div
                      role="group"
                      aria-label={t("contact.findUs")}
                      className="inline-flex rounded-full border bg-background p-1 shadow-soft"
                    >
                      <button
                        type="button"
                        onClick={() => setLayer("map")}
                        aria-pressed={layer === "map"}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          layer === "map"
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <MapIcon className="size-3.5" aria-hidden="true" />
                        {t("contact.mapView")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLayer("satellite")}
                        aria-pressed={layer === "satellite"}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          layer === "satellite"
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Globe className="size-3.5" aria-hidden="true" />
                        {t("contact.satelliteView")}
                      </button>
                    </div>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void copyCoordinates()}
                    className="h-9 rounded-full px-4 text-xs"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5 text-brand" aria-hidden="true" />
                        {t("contact.coordsCopied")}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        {t("contact.copyCoords")}
                      </>
                    )}
                  </Button>

                  <Button asChild size="pill" className="h-9 px-4 text-xs">
                    <a href={mapInfo.directionsUrl} target="_blank" rel="noreferrer">
                      <Navigation className="size-3.5" aria-hidden="true" />
                      {t("contact.getDirections")}
                    </a>
                  </Button>
                </div>
              }
            />

            <div className="relative mt-8 overflow-hidden rounded-3xl border bg-card shadow-lift">
              <iframe
                src={iframeSrc}
                title={`${churchName} — ${t("contact.findUs")}`}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[360px] w-full border-0 sm:h-[440px] lg:h-[480px]"
              />

              <div className="flex flex-wrap items-center justify-between gap-4 border-t bg-card/95 px-5 py-4 backdrop-blur sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-brand">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{churchName}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {displayAddress} · {mapInfo.coordsLabel}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="outline" size="sm" className="rounded-full text-xs">
                    <a href={mapInfo.externalUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      {t("contact.openInMaps")}
                    </a>
                  </Button>
                  <Button asChild size="sm" className="rounded-full text-xs">
                    <a href={mapInfo.directionsUrl} target="_blank" rel="noreferrer">
                      <Navigation className="size-3.5" aria-hidden="true" />
                      {t("contact.getDirections")}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
