// API Module

import { supabase } from "./supabaseClient.js";

export async function fetchMenu() {

    const { data, error } = await supabase
        .from("items")
        .select("id, name, category, price, is_available, is_archived")
        .eq("is_archived", false)
        .eq("is_available", true);

    if (error) {
        console.error("Supabase menu error:", error.message);
        throw new Error("Unable to load menu.");
    }

    if (!Array.isArray(data)) {
        throw new Error("Invalid menu data.");
    }

    return data.filter(item =>
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price >= 0
    );

}