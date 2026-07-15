import { createClient } from "@supabase/supabase-js";

type SupabaseConfig = {
  url: string;
  anonKey: string;
  allowedEmail: string;
};

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  const allowedEmail = import.meta.env.VITE_ALLOWED_EMAIL?.trim().toLowerCase();
  if (!url || !anonKey || !allowedEmail) return null;
  try {
    new URL(url);
  } catch {
    return null;
  }
  return { url, anonKey, allowedEmail };
}

const config = getSupabaseConfig();

export const supabase = config
  ? createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "flowmaker-auth",
      },
    })
  : null;

export const allowedEmail = config?.allowedEmail ?? null;
