import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = "https://tybberwpbnviretjmjhq.supabase.co";

const supabaseKey = "sb_publishable_fHZWE73FyRfUzg3G213DJg_eyM3MNl8";

export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);