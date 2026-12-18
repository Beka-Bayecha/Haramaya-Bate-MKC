import { queryOptions } from "@tanstack/react-query";
import { getPublicData } from "./content.functions";

export const publicDataQuery = queryOptions({
  queryKey: ["public-data"],
  queryFn: () => getPublicData(),
  staleTime: 60_000,
});

export type PublicData = Awaited<ReturnType<typeof getPublicData>>;

const LOCAL_CHURCH_IMAGES = new Set([
  "bible-study.jpg",
  "children.jpg",
  "choir.jpg",
  "fellowship.jpg",
  "hero-worship.jpg",
  "outreach.jpg",
  "prayer.jpg",
  "youth.jpg",
]);

export function resolveChurchImageUrl(url: string | null): string | null {
  if (!url) return null;
  const legacyImage = url.match(/\/__l5e\/assets-v1\/[^/]+\/([^/?#]+)$/);
  if (legacyImage?.[1] && LOCAL_CHURCH_IMAGES.has(legacyImage[1])) {
    return `/images/${legacyImage[1]}`;
  }
  return url;
}

/** Turns a YouTube or Facebook video link into an embeddable player link. */
export function toEmbedUrl(url: string): string | null {
  const value = url.trim();
  if (!value) return null;
  try {
    const u = new URL(value);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (host.endsWith("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return value;
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      const live = u.pathname.match(/^\/(?:live|shorts)\/([^/]+)/);
      if (live?.[1]) return `https://www.youtube.com/embed/${live[1]}`;
      const channel = u.pathname.match(/^\/channel\/([^/]+)/);
      if (channel?.[1]) return `https://www.youtube.com/embed/live_stream?channel=${channel[1]}`;
      return null;
    }
    if (host.endsWith("facebook.com") || host === "fb.watch") {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(value)}&show_text=false`;
    }
    return null;
  } catch {
    return null;
  }
}

export const CHURCH_LOCATION = {
  lat: 9.412876,
  lng: 42.043565,
  shareUrl: "https://maps.app.goo.gl/5cAKvsAe1Et113FW6",
  defaultLabel: "Haramaya Bate, Oromia, Ethiopia",
} as const;

export function buildGoogleMapsEmbedUrl(lat: number, lng: number, satellite = false): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&t=${satellite ? "k" : "m"}&output=embed`;
}

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

function extractCoordinates(url: string): { lat: number; lng: number } | null {
  const match = url.match(/(?:@|q=|search\/)(-?\d+(?:\.\d+)?),\s*\+?(-?\d+(?:\.\d+)?)/);
  if (!match?.[1] || !match[2]) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

/** Resolves embed, external share, and directions URLs from configured map or address fields. */
export function resolveChurchMap(mapEmbedUrl: string, addressValue?: string) {
  const trimmedEmbed = mapEmbedUrl.trim();
  const trimmedAddress = (addressValue ?? "").trim();

  if (/^https:\/\/.*(?:\/maps\/embed|output=embed)/i.test(trimmedEmbed)) {
    const coords = extractCoordinates(trimmedEmbed) ?? CHURCH_LOCATION;
    return {
      lat: coords.lat,
      lng: coords.lng,
      embedMapUrl: trimmedEmbed,
      embedSatelliteUrl: buildGoogleMapsEmbedUrl(coords.lat, coords.lng, true),
      externalUrl: /^https?:\/\//i.test(trimmedAddress) ? trimmedAddress : CHURCH_LOCATION.shareUrl,
      directionsUrl: buildGoogleMapsDirectionsUrl(coords.lat, coords.lng),
      coordsLabel: `${coords.lat.toFixed(6)}° N, ${coords.lng.toFixed(6)}° E`,
      supportsLayerToggle: false,
    };
  }

  const coords =
    extractCoordinates(trimmedEmbed) ??
    extractCoordinates(trimmedAddress) ?? {
      lat: CHURCH_LOCATION.lat,
      lng: CHURCH_LOCATION.lng,
    };
  const externalUrl = /^https?:\/\//i.test(trimmedEmbed)
    ? trimmedEmbed
    : /^https?:\/\//i.test(trimmedAddress)
      ? trimmedAddress
      : CHURCH_LOCATION.shareUrl;

  return {
    lat: coords.lat,
    lng: coords.lng,
    embedMapUrl: buildGoogleMapsEmbedUrl(coords.lat, coords.lng, false),
    embedSatelliteUrl: buildGoogleMapsEmbedUrl(coords.lat, coords.lng, true),
    externalUrl,
    directionsUrl: buildGoogleMapsDirectionsUrl(coords.lat, coords.lng),
    coordsLabel: `${coords.lat.toFixed(6)}° N, ${coords.lng.toFixed(6)}° E`,
    supportsLayerToggle: true,
  };
}

/** Ethiopia is UTC+3 all year; a fixed offset keeps server and browser output identical. */
const ETHIOPIA_OFFSET_MS = 3 * 60 * 60 * 1000;

export function dateParts(value: string | null | undefined) {
  if (!value) return null;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const ms = Date.parse(dateOnly ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(ms)) return null;
  const d = new Date(dateOnly ? ms : ms + ETHIOPIA_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    day: d.getUTCDate(),
    monthIndex: d.getUTCMonth(),
    year: d.getUTCFullYear(),
    time: dateOnly ? null : `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    ms,
  };
}
