import { createServerFn } from "@tanstack/react-start";
import { createPublicClient } from "./public-client.server";

/** Everything the public pages show, in one request. Only published rows are readable. */
export const getPublicData = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createPublicClient();
  const now = new Date().toISOString();
  const [content, ministries, leaders, sermons, events, gallery, announcements] = await Promise.all(
    [
      sb.from("site_content").select("key,value_en,value_om,value_am"),
      sb.from("ministries").select("*").order("sort_order").order("created_at"),
      sb.from("leaders").select("*").order("sort_order").order("created_at"),
      sb
        .from("sermons")
        .select("*")
        .order("sermon_date", { ascending: false, nullsFirst: false })
        .limit(200),
      sb.from("events").select("*").order("starts_at", { ascending: true }).limit(200),
      sb.from("gallery_images").select("*").order("sort_order").order("created_at").limit(300),
      sb
        .from("announcements")
        .select("*")
        .or(`published_at.is.null,published_at.lte.${now}`)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order("created_at", { ascending: false })
        .limit(50),
    ],
  );
  const failed = [content, ministries, leaders, sermons, events, gallery, announcements].find(
    (r) => r.error,
  );
  if (failed?.error) {
    console.error("getPublicData failed", failed.error);
    throw new Error("Could not load site content");
  }
  const siteContent: Record<string, { en: string; om: string; am: string }> = {};
  for (const row of content.data ?? []) {
    siteContent[row.key] = { en: row.value_en, om: row.value_om, am: row.value_am };
  }
  return {
    content: siteContent,
    ministries: ministries.data ?? [],
    leaders: leaders.data ?? [],
    sermons: sermons.data ?? [],
    events: events.data ?? [],
    gallery: gallery.data ?? [],
    announcements: announcements.data ?? [],
  };
});
