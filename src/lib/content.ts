import { queryOptions } from "@tanstack/react-query";
import { getPublicData } from "./content.functions";

const LOCAL_CHURCH_IMAGES: Record<string, string> = {
  "bible-study.jpg": "/images/bible-study.jpg",
  "children.jpg": "/images/children.jpg",
  "choir.jpg": "/images/choir.jpg",
  "fellowship.jpg": "/images/fellowship.jpg",
  "hero-worship.jpg": "/images/hero-worship.jpg",
  "mkc-logo.png": "/favicon.png",
  "outreach.jpg": "/images/outreach.jpg",
  "prayer.jpg": "/images/prayer.jpg",
  "youth.jpg": "/images/youth.jpg",
};

export const publicDataQuery = queryOptions({
  queryKey: ["public-data"],
  queryFn: () => getPublicData(),
  staleTime: 60_000,
});

export type PublicData = Awaited<ReturnType<typeof getPublicData>>;

export function resolveChurchImageUrl(url: string | null): string | null {
  if (!url) return null;
  const assetPath = url.startsWith("/__l5e/assets-v1/") ? url.split(/[?#]/, 1)[0] : null;
  if (!assetPath) return url;
  const filename = assetPath.slice(assetPath.lastIndexOf("/") + 1);
  return LOCAL_CHURCH_IMAGES[filename] ?? url;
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
