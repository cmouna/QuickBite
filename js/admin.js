// QUICKBITE ADMIN DASHBOARD

import { supabase } from "./supabaseClient.js";
import { requireAdmin } from "./authGuard.js";


// HTML ELEMENTS

const searchInput = document.getElementById("admin-search");
const statusFilter = document.getElementById("status-filter");
const itemsContainer = document.getElementById("admin-items");
const loading = document.getElementById("admin-loading");
const message = document.getElementById("admin-message");

const previousButton = document.getElementById("previous-page");
const nextButton = document.getElementById("next-page");
const pageInfo = document.getElementById("page-info");

const exportButton = document.getElementById("export-csv");
const logoutButton = document.getElementById("admin-logout");


// PAGINATION SETTINGS

const pageSize = 10;
let currentPage = 0;
let totalItems = 0;
let searchTimer;


// LOAD ADMIN CATALOG

async function loadAdminItems() {

    loading.style.display = "block";
    itemsContainer.replaceChildren();
    message.textContent = "";

    const searchText = searchInput.value.trim();
    const selectedStatus = statusFilter.value;

    let query = supabase
        .from("items")
        .select(
            "id, name, category, price, is_available, is_archived",
            { count: "exact" }
        );

    if (searchText) {
        query = query.ilike("name", `%${searchText}%`);
    }

    if (selectedStatus === "available") {
        query = query
            .eq("is_available", true)
            .eq("is_archived", false);
    }

    if (selectedStatus === "unavailable") {
        query = query
            .eq("is_available", false)
            .eq("is_archived", false);
    }

    if (selectedStatus === "archived") {
        query = query.eq("is_archived", true);
    }

    const from = currentPage * pageSize;
    const to = from + pageSize - 1;

    const { data, count, error } = await query
        .order("name")
        .range(from, to);

    loading.style.display = "none";

    if (error) {
        message.textContent = "Unable to load catalog.";
        console.error(error);
        return;
    }

    totalItems = count || 0;

    if (!data || data.length === 0) {
        message.textContent = "No food items found.";
        updatePagination();
        return;
    }

    data.forEach(item => {

        const card = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = item.name;

        const category = document.createElement("p");
        category.textContent = `Category: ${item.category}`;

        const price = document.createElement("p");
        price.textContent = `Price: ₹${item.price}`;

        const availability = document.createElement("p");

        availability.textContent = item.is_archived
            ? "Archived"
            : item.is_available
                ? "Available"
                : "Unavailable";

        card.append(name, category, price, availability);

        if (!item.is_archived) {

            const toggleButton = document.createElement("button");

            toggleButton.type = "button";

            toggleButton.textContent = item.is_available
                ? "Mark Unavailable"
                : "Mark Available";

            toggleButton.addEventListener("click", async () => {

                const { error } = await supabase
                    .from("items")
                    .update({
                        is_available: !item.is_available
                    })
                    .eq("id", item.id);

                if (error) {
                    message.textContent = "Unable to update availability.";
                    console.error(error);
                    return;
                }

                await loadAdminItems();

            });

            const archiveButton = document.createElement("button");

            archiveButton.type = "button";
            archiveButton.textContent = "Archive Item";

            archiveButton.addEventListener("click", async () => {

                const confirmed = confirm(
                    `Archive ${item.name}?`
                );

                if (!confirmed) return;

                const { error } = await supabase
                    .from("items")
                    .update({
                        is_archived: true,
                        is_available: false
                    })
                    .eq("id", item.id);

                if (error) {
                    message.textContent = "Unable to archive item.";
                    console.error(error);
                    return;
                }

                await loadAdminItems();

            });

            card.append(toggleButton, archiveButton);

        }

        itemsContainer.appendChild(card);

    });

    updatePagination();

}


// UPDATE PAGINATION

function updatePagination() {

    const totalPages = Math.max(
        1,
        Math.ceil(totalItems / pageSize)
    );

    pageInfo.textContent =
        `Page ${currentPage + 1} of ${totalPages}`;

    previousButton.disabled = currentPage === 0;

    nextButton.disabled =
        currentPage >= totalPages - 1;

}


// SEARCH WITH 300ms DEBOUNCE

searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {

        currentPage = 0;
        loadAdminItems();

    }, 300);

});


// STATUS FILTER

statusFilter.addEventListener("change", () => {

    currentPage = 0;
    loadAdminItems();

});


// PREVIOUS PAGE

previousButton.addEventListener("click", () => {

    if (currentPage > 0) {
        currentPage--;
        loadAdminItems();
    }

});


// NEXT PAGE

nextButton.addEventListener("click", () => {

    if ((currentPage + 1) * pageSize < totalItems) {
        currentPage++;
        loadAdminItems();
    }

});


// CSV EXPORT

exportButton.addEventListener("click", async () => {

    const { data, error } = await supabase
        .from("items")
        .select(
            "id, name, category, price, is_available, is_archived"
        )
        .order("name");

    if (error) {
        message.textContent = "CSV export failed.";
        console.error(error);
        return;
    }

    function escapeCSV(value) {

        let text = String(value ?? "");

        if (/^[=+\-@\t\r]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;

    }

    const headers = [
        "ID",
        "Name",
        "Category",
        "Price",
        "Available",
        "Archived"
    ];

    const rows = data.map(item => [
        item.id,
        item.name,
        item.category,
        item.price,
        item.is_available,
        item.is_archived
    ]);

    const csv = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(
        [csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "quickbite-catalog.csv";

    link.click();

    URL.revokeObjectURL(url);

});


// ADMIN LOGOUT

logoutButton.addEventListener("click", async () => {

    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error(error);
        return;
    }

    window.location.replace("login.html");

});


// START ADMIN DASHBOARD

async function initializeAdmin() {

    const user = await requireAdmin();

    if (!user) return;

    await loadAdminItems();

}

initializeAdmin();