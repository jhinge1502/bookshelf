import { createClient } from "@supabase/supabase-js";
import { useAuth } from "@clerk/nextjs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// Authenticated client — use in components where the user is signed in
export function useSupabase() {
  const { getToken } = useAuth();

  return createClient(supabaseUrl, supabaseKey, {
    accessToken: () => getToken(),
  });
}

// Public client — use for unauthenticated reads (e.g. homepage bookshelf)
export const supabase = createClient(supabaseUrl, supabaseKey);
