import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Emoji visitors may react with. Kept in sync with the public page. */
export const REACTION_EMOJIS = ["👍", "❤️", "🙏", "🎉", "😢"] as const;

const toggleSchema = z.object({
  postId: z.string().uuid(),
  /** The new emoji, or null to remove the visitor's reaction entirely. */
  emoji: z.union([z.enum(REACTION_EMOJIS), z.null()]),
  /** Anonymous per-browser token generated on the client; lets a visitor undo their own reaction. */
  visitorToken: z.string().trim().min(8).max(64),
});

const commentSchema = z.object({
  postId: z.string().uuid(),
  name: z.string().trim().max(80),
  body: z.string().trim().min(1).max(1000),
  lang: z.enum(["en", "om", "am"]),
});

/** Sets the visitor's single reaction on a post (one emoji per visitor per post), or clears it. */
export const togglePostReaction = createServerFn({ method: "POST" })
  .inputValidator((d) => toggleSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: post, error: postError } = await supabaseAdmin
      .from("community_posts")
      .select("id,published")
      .eq("id", data.postId)
      .maybeSingle();
    if (postError || !post?.published) return { ok: false as const };

    const { error: removeError } = await supabaseAdmin
      .from("post_reactions")
      .delete()
      .eq("post_id", post.id)
      .eq("visitor_token", data.visitorToken);
    if (removeError) {
      console.error("togglePostReaction remove failed", removeError);
      return { ok: false as const };
    }
    if (data.emoji) {
      const { error: insertError } = await supabaseAdmin.from("post_reactions").insert({
        post_id: post.id,
        emoji: data.emoji,
        visitor_token: data.visitorToken,
      });
      if (insertError) {
        console.error("togglePostReaction insert failed", insertError);
        return { ok: false as const };
      }
    }
    return { ok: true as const };
  });

/** Stores a public comment on a community post. */
export const submitPostComment = createServerFn({ method: "POST" })
  .inputValidator((d) => commentSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: post, error: postError } = await supabaseAdmin
      .from("community_posts")
      .select("id,published")
      .eq("id", data.postId)
      .maybeSingle();
    if (postError || !post?.published) return { ok: false as const };

    const { error } = await supabaseAdmin.from("post_comments").insert({
      post_id: post.id,
      author: data.name || "",
      body: data.body,
      lang: data.lang,
    });
    if (error) {
      console.error("submitPostComment failed", error);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
