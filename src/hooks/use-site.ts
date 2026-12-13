import { useSuspenseQuery } from "@tanstack/react-query";
import { publicDataQuery } from "@/lib/content";
import { useI18n } from "@/i18n";

/** Public site data plus `c(key)`: the editable text for a key in the visitor's language ("" when empty). */
export function useSite() {
  const { data } = useSuspenseQuery(publicDataQuery);
  const { pick } = useI18n();
  const c = (key: string) => pick(data.content[key]);
  /** Values that are the same in every language (phone, links) are stored in the English slot. */
  const raw = (key: string) => (data.content[key]?.en ?? "").trim();
  return { ...data, c, raw };
}
