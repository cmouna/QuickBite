// Authentication Protection Module

import { supabase } from "./supabaseClient.js";


// CUSTOMER AUTHENTICATION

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


// ADMIN AUTHENTICATION

export async function requireAdmin() {

    const user = await requireAuth();

    if (!user) {
        return null;
    }

    const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error || !data) {

        alert("Access denied! Admin permission required.");

        window.location.replace("index.html");

        return null;
    }

    return user;
}