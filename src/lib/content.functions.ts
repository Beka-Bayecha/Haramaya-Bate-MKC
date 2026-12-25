import { createServerFn } from "@tanstack/react-start";
import { createPublicClient } from "./public-client.server";

const safe = <T>(
  p: PromiseLike<{ data: T | null; error: unknown }>,
): Promise<{ data: T | null; error: unknown }> =>
  Promise.resolve(p).then(
    (r) => r,
    (e) => ({ data: null, error: e }),
  );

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
    // site_content is wrapped too: even a full Supabase outage degrades to an
    // empty-content render instead of the error page.
    safe(sb.from("site_content").select("key,value_en,value_om,value_am")),
    // All other tables are optional — an error returns empty arrays, not a crash
    safe(sb.from("ministries").select("*").order("sort_order").order("created_at")),
    safe(sb.from("leaders").select("*").order("sort_order").order("created_at")),
    safe(
      sb
        .from("sermons")
        .select("*")
        .order("sermon_date", { ascending: false, nullsFirst: false })
        .limit(200),
    ),
    safe(sb.from("events").select("*").order("starts_at", { ascending: true }).limit(200)),
    safe(sb.from("gallery_images").select("*").order("sort_order").order("created_at").limit(300)),
    safe(
      sb
        .from("announcements")
        .select("*")
        .or(`published_at.is.null,published_at.lte.${now}`)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order("created_at", { ascending: false })
        .limit(50),
    ),
    safe(
      sb
        .from("community_posts")
        .select("*")
        .order("posted_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(100),
    ),
    safe(sb.from("weekly_programs").select("*").order("sort_order").order("created_at")),
    safe(
      sb
        .from("live_sessions")
        .select("*")
        .order("scheduled_at", { ascending: false, nullsFirst: false })
        .limit(20),
    ),
  ]);

  // Log site_content errors — but don't throw; the site renders with empty content
  // rather than showing an error page. This prevents RLS / missing-migration crashes.
  if (content.error) {
    console.error("getPublicData: site_content fetch failed", content.error);
  }

  // Log warnings for any optional tables that failed (unapplied migrations, RLS, etc.)
  const optional: Array<[string, { data: unknown; error: unknown }]> = [
    ["site_content", content],
    ["ministries", ministries],
    ["leaders", leaders],
    ["sermons", sermons],
    ["events", events],
    ["gallery_images", gallery],
    ["announcements", announcements],
    ["community_posts", communityPosts],
    ["weekly_programs", weeklyPrograms],
    ["live_sessions", liveSessions],
  ];
  for (const [name, result] of optional) {
    if (result.error) {
      console.warn(
        `getPublicData: ${name} unavailable (run migrations or check RLS)`,
        result.error,
      );
    }
  }

  const siteContent: Record<string, { en: string; ao: string; am: string }> = {};
  for (const row of content.data ?? []) {
    siteContent[row.key] = { en: row.value_en, ao: row.value_om, am: row.value_am };
  }

  // Engagement data (post reactions + comments). Optional.
  const [reactionRows, commentRows] = await Promise.all([
    safe(sb.from("post_reactions").select("post_id,emoji").limit(5000)),
    safe(
      sb
        .from("post_comments")
        .select("id,post_id,author,body,created_at,parent_comment_id,is_admin_reply")
        .order("created_at", { ascending: true })
        .limit(1000),
    ),
  ]);

  if (reactionRows.error) {
    console.warn("post_reactions unavailable; run the engagement migration", reactionRows.error);
  }
  if (commentRows.error) {
    console.warn("post_comments unavailable; run the engagement migration", commentRows.error);
  }

  const reactions: Record<string, Record<string, number>> = {};
  for (const row of (reactionRows.data as Array<{ post_id: string; emoji: string }> | null) ?? []) {
    const perPost = (reactions[row.post_id] ??= {});
    perPost[row.emoji] = (perPost[row.emoji] ?? 0) + 1;
  }

  return {
    content: siteContent,
    ministries: (ministries.data as typeof ministries.data) ?? [],
    leaders: (leaders.data as typeof leaders.data) ?? [],
    sermons: (sermons.data as typeof sermons.data) ?? [],
    events: (events.data as typeof events.data) ?? [],
    gallery: (gallery.data as typeof gallery.data) ?? [],
    announcements: (announcements.data as typeof announcements.data) ?? [],
    communityPosts: (communityPosts.data as typeof communityPosts.data) ?? [],
    weeklyPrograms: (weeklyPrograms.data as typeof weeklyPrograms.data) ?? [],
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
    comments:
      (commentRows.data as Array<{
        id: string;
        post_id: string;
        author: string;
        body: string;
        created_at: string;
        parent_comment_id: string | null;
        is_admin_reply: boolean;
      }> | null) ?? [],
  };
});
