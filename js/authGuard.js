// Authentication Protection Module

import { supabase } from "./supabaseClient.js";

export async function requireAuth() {

    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
        window.location.replace("login.html");
        return null;
    }

    // Detect logout from another tab

    supabase.auth.onAuthStateChange((event) => {

        if (event === "SIGNED_OUT") {
            window.location.replace("login.html");
        }

    });

    return data.session.user;
}