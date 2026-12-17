import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  kind: z.enum(["prayer", "contact"]),
  name: z.string().trim().max(120),
  email: z.union([z.literal(""), z.string().trim().email().max(200)]),
  phone: z.string().trim().max(40),
  subject: z.string().trim().max(200),
  message: z.string().trim().min(1).max(4000),
  confidential: z.boolean(),
  lang: z.enum(["en", "ao", "am", "om"]),
});

/** Stores a prayer request or contact message. Visitors can never read these back. */
export const submitMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } =
      data.kind === "prayer"
        ? await supabaseAdmin.from("prayer_requests").insert({
            name: data.name,
            email: data.email,
            phone: data.phone,
            message: data.message,
            is_confidential: data.confidential,
            lang: data.lang,
          })
        : await supabaseAdmin.from("contact_messages").insert({
            name: data.name,
            email: data.email,
            phone: data.phone,
            subject: data.subject,
            message: data.message,
            lang: data.lang,
          });
    if (error) {
      console.error("submitMessage failed", error);
      return { ok: false };
    }
    return { ok: true };
  });
