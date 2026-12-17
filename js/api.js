// API Module

export async function fetchMenu() {

    const response = await fetch("./menu.json");

    if (!response.ok) {
        throw new Error("Unable to load menu.");
    }

    const menuItems = await response.json();

    if (!Array.isArray(menuItems)) {
        throw new Error("Invalid menu data.");
    }

    return menuItems.filter(item =>
        item.available === true &&
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price >= 0
    );

}