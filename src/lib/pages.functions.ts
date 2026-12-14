import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { createPublicClient } from "./public-client.server";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const getPublishedPage = createServerFn({ method: "GET" })
  .inputValidator((data) => slugSchema.parse(data))
  .handler(async ({ data: slug }) => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("site_pages")
      .select("*")
      .eq("published", true)
      .or(`slug_en.eq.${slug},slug_om.eq.${slug},slug_am.eq.${slug}`)
      .maybeSingle();

    if (error) {
      console.error("Could not load published page", error);
      throw new Error("Could not load page");
    }

    return data;
  });
