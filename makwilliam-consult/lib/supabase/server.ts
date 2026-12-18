import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  
  // TEMPORARY HARDCODE TO TEST CONNECTION
  const supabaseUrl = "https://ndisjlpsfombqhigrvux.supabase.co";
  const supabaseKey = "sb_publishable_X-JhSeQtGp5jP4RuPhzz0Q_wmoSBjCD";

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Ignored
        }
      },
    },
  });
}