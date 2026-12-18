import { createServerFn } from "@tanstack/react-start";
import { createPublicClient } from "./public-client.server";

/** Everything the public pages show, in one request. Only published rows are readable. */
export const getPublicData = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createPublicClient();
  const now = new Date().toISOString();
  const [
    content,
    ministries,
    leaders,
    sermons,
    events,
    gallery,
    announcements,
    communityPosts,
    weeklyPrograms,
    liveSessions,
  ] = await Promise.all([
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
    sb
      .from("community_posts")
      .select("*")
      .order("posted_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(100),
    sb.from("weekly_programs").select("*").order("sort_order").order("created_at"),
    sb
      .from("live_sessions")
      .select("*")
      .order("scheduled_at", { ascending: false, nullsFirst: false })
      .limit(20)
      .then(
        (r) => r,
        () => ({ data: null, error: null }),
      ),
  ]);
  const failed = [
    content,
    ministries,
    leaders,
    sermons,
    events,
    gallery,
    announcements,
    communityPosts,
    weeklyPrograms,
  ].find((r) => r.error);
  if (failed?.error) {
    console.error("getPublicData failed", failed.error);
    throw new Error("Could not load site content");
  }
  if (liveSessions.error) {
    console.warn("live_sessions unavailable; run the live sessions migration", liveSessions.error);
  }
  const siteContent: Record<string, { en: string; ao: string; am: string }> = {};
  for (const row of content.data ?? []) {
    siteContent[row.key] = { en: row.value_en, ao: row.value_om, am: row.value_am };
  }

  // Engagement data (post reactions + comments). Optional: if the engagement
  // migration has not been applied yet, the site still renders without them.
  const [reactionRows, commentRows] = await Promise.all([
    sb
      .from("post_reactions")
      .select("post_id,emoji")
      .limit(5000)
      .then(
        (r) => r,
        () => ({ data: null, error: null }),
      ),
    sb
      .from("post_comments")
      .select("id,post_id,author,body,created_at,parent_comment_id,is_admin_reply")
      .order("created_at", { ascending: true })
      .limit(1000)
      .then(
        (r) => r,
        () => ({ data: null, error: null }),
      ),
  ]);
  if (reactionRows.error) {
    console.warn("post_reactions unavailable; run the engagement migration", reactionRows.error);
  }
  if (commentRows.error) {
    console.warn("post_comments unavailable; run the engagement migration", commentRows.error);
  }
  const reactions: Record<string, Record<string, number>> = {};
  for (const row of reactionRows.data ?? []) {
    const perPost = (reactions[row.post_id] ??= {});
    perPost[row.emoji] = (perPost[row.emoji] ?? 0) + 1;
  }

  return {
    content: siteContent,
    ministries: ministries.data ?? [],
    leaders: leaders.data ?? [],
    sermons: sermons.data ?? [],
    events: events.data ?? [],
    gallery: gallery.data ?? [],
    announcements: announcements.data ?? [],
    communityPosts: communityPosts.data ?? [],
    weeklyPrograms: weeklyPrograms.data ?? [],
    liveSessions: (liveSessions.data ?? []) as Array<{
      id: string;
      title_en: string;
      title_om: string;
      title_am: string;
      description_en: string;
      description_om: string;
      description_am: string;
      stream_url: string;
      scheduled_at: string | null;
      is_live: boolean;
      published: boolean;
    }>,
    reactions,
    comments: commentRows.data ?? [],
  };
});
