import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Emoji members may react with. Kept in sync with the public community posts page. */
export const REACTION_EMOJIS = ["👍", "❤️", "🙏", "🎉", "😢"] as const;

/** Display name stored on admin replies to community post comments. */
export const ADMIN_REPLY_AUTHOR = "Church leadership";

const eventSchema = z.object({
  kind: z.enum(["member_login", "member_logout"]),
  email: z.string().trim().email().max(200),
});

/** Records a member sign-in or sign-out so the admin dashboard can show it. */
export const recordMemberEvent = createServerFn({ method: "POST" })
  .inputValidator((d) => eventSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("member_events").insert({
      kind: data.kind,
      user_email: data.email,
    });
    if (error) {
      console.error("recordMemberEvent failed", error);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
