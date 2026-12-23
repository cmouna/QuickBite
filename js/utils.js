// Utility Module

// CALCULATE TOTAL

export function calcTotal(price, quantity) {
    return price * quantity;
}


// GET SAVED ORDERS

export function getSavedOrders() {
    try {
        const orders = JSON.parse(
            localStorage.getItem("quickBiteOrders") || "[]"
        );

        return Array.isArray(orders) ? orders : [];
    }
    catch {
        return [];
    }
}


// SAVE ORDERS

export function saveOrders(orders) {
    localStorage.setItem(
        "quickBiteOrders",
        JSON.stringify(orders)
    );
}


// GET SAVED CART

export function getSavedCart() {
    try {
        const cart = JSON.parse(
            localStorage.getItem("quickBiteCart") || "[]"
        );

        return Array.isArray(cart) ? cart : [];
    }
    catch {
        return [];
    }
}


// SAVE CART

export function saveCart(cart) {
    localStorage.setItem(
        "quickBiteCart",
        JSON.stringify(cart)
    );
}


// CLEAR CART

export function clearCart() {
    localStorage.removeItem("quickBiteCart");
}