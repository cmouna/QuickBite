// Food Details Module

import { fetchMenu } from "./api.js";

const detailsContainer = document.getElementById("details-container");

async function loadFoodDetails() {

    try {

        // Get food ID from URL

        const params = new URLSearchParams(window.location.search);

        const foodId = Number(params.get("id"));

        // Fetch menu items

        const menuItems = await fetchMenu();

        // Find selected food item

        const selectedItem = menuItems.find(item =>
            item.id === foodId
        );

        // Check invalid ID

        if (!selectedItem) {

            detailsContainer.textContent = "Item not found.";

            return;

        }

        // Display food details

        detailsContainer.innerHTML = `
            <article class="menu-card">
                <h2>${selectedItem.name}</h2>

                <p><strong>Category:</strong> ${selectedItem.category}</p>

                <p><strong>Price:</strong> ₹${selectedItem.price}</p>

                <p><strong>Availability:</strong>
                    ${selectedItem.available ? "Available" : "Not Available"}
                </p>

                <a href="index.html" class="btn">
                    Back to Menu
                </a>
            </article>
        `;

    }

    catch (error) {

        detailsContainer.textContent =
            "Unable to load food details.";

        console.error(error);

    }

}

loadFoodDetails();