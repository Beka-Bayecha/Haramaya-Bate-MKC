import { createServerFn } from "@tanstack/react-start";
import { loadPopupScripture } from "./scripture.server";

/** Exact scripture for the welcome pop-up, fetched server-side from open Bible sources. */
export const getPopupVerses = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await loadPopupScripture();
  } catch (error) {
    console.error("getPopupVerses failed", error);
    return [];
  }
});
