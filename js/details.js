// Food Details Module

import { fetchMenu } from "./api.js";
import { requireAuth } from "./authGuard.js";
const detailsContainer = document.getElementById("details-container");

async function loadFoodDetails() {

    try {

        // Get food ID from URL

        const params = new URLSearchParams(window.location.search);

        const foodId = params.get("id");

        // Fetch menu items

        const menuItems = await fetchMenu();

        // Find selected food item

        const selectedItem = menuItems.find(item =>
    String(item.id) === foodId
);

        // Check invalid ID

        if (!selectedItem) {

            detailsContainer.textContent = "Item not found.";

            return;

        }

      // Display food details

const card = document.createElement("article");
card.className = "menu-card";

const heading = document.createElement("h2");
heading.textContent = selectedItem.name;

const category = document.createElement("p");
category.textContent = `Category: ${selectedItem.category}`;

const price = document.createElement("p");
price.textContent = `Price: ₹${selectedItem.price}`;

const status = document.createElement("p");
status.textContent = selectedItem.is_available
    ? "Available"
    : "Not Available";

const backLink = document.createElement("a");
backLink.href = "index.html";
backLink.className = "btn";
backLink.textContent = "Back to Menu";

card.appendChild(heading);
card.appendChild(category);
card.appendChild(price);
card.appendChild(status);
card.appendChild(backLink);

detailsContainer.textContent = "";
detailsContainer.appendChild(card);

    }

    catch (error) {

        detailsContainer.textContent =
            "Unable to load food details.";

        console.error(error);

    }

}

async function initializeDetailsPage() {

    const user = await requireAuth();

    if (!user) {
        return;
    }

    loadFoodDetails();

}

initializeDetailsPage();