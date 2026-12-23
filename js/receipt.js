import { supabase } from "./supabaseClient.js";

const receiptItems = document.getElementById("receipt-items");

async function loadReceipt() {

    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("id");

    if (!orderId) {
        receiptItems.textContent = "No order ID provided.";
        return;
    }

    const { data: order, error } = await supabase
        .from("orders")
        .select(`
            id,
            customer_name,
            total_amount,
            created_at,
            order_items (
                item_name,
                unit_price,
                quantity,
                line_total
            )
        `)
        .eq("id", orderId)
        .single();

    if (error || !order) {
        receiptItems.textContent = "Unable to load receipt.";
        console.error(error);
        return;
    }

    document.getElementById("receipt-date").textContent =
        "Date: " + new Date(order.created_at).toLocaleString();

    document.getElementById("receipt-order-id").textContent =
        "Order ID: " + order.id;

    document.getElementById("receipt-customer").textContent =
        order.customer_name || "Customer";

    order.order_items.forEach(item => {

        const row = document.createElement("p");

        row.textContent =
            `${item.item_name} × ${item.quantity} — ₹${Number(item.line_total).toFixed(2)}`;

        receiptItems.appendChild(row);

    });

    document.getElementById("receipt-total").textContent =
        "Total: ₹" + Number(order.total_amount).toFixed(2);

}

loadReceipt();