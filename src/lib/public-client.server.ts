import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Last-resort public values. The URL and the publishable (anon) key are public
// by design — the key ships in the browser bundle — so embedding them only as a
// fallback keeps the site rendering when the host has no env vars configured.
const FALLBACK_URL = "https://iepqogyhmexwitapzdly.supabase.co";
const FALLBACK_KEY = "sb_publishable_AcK5cnjAscJA83t33jRueQ_6lhJ4FFP";

function resolveEnv(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === "string" && value.trim() !== "") return value.trim();
  }
  return undefined;
}

/** Server client for public, read-only data. Create it inside a handler. */
export function createPublicClient() {
  const url = resolveEnv("SUPABASE_URL", "VITE_SUPABASE_URL") ?? FALLBACK_URL;
  const key =
    resolveEnv("SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY") ??
    FALLBACK_KEY;

  if (!/^https?:\/\//.test(url) || !key) {
    throw new Error(
      `Invalid Supabase configuration: url=${JSON.stringify(url)} keyPresent=${Boolean(key)}`,
    );
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}
