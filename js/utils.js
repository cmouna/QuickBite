// Utility Module

export function calcTotal(price, quantity) {

    return price * quantity;

}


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


export function saveOrders(orders) {

    localStorage.setItem(
        "quickBiteOrders",
        JSON.stringify(orders)
    );

}