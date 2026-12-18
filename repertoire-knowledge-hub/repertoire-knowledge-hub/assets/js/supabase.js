
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Your Supabase project details
const SUPABASE_URL = "https://ibnqamcoagbisqhxtsna.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_QuHqxD-IhhemJX6RcNjFlw_BARuFsoa";

// Create the connection
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
