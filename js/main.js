// Main Application Module
import { supabase } from "./supabaseClient.js";
import { fetchMenu } from "./api.js";
import { requireAuth } from "./authGuard.js";
import {
    calcTotal,
    getSavedOrders,
    saveOrders,
    getSavedCart,
    saveCart,
    clearCart
} from "./utils.js";

import {
    displayMenu,
    populateSelect,
    displayOrders
} from "./ui.js";


// GLOBAL VARIABLES

let menuItems = [];
let selectedCategory = "All";
let searchTimer;


// HTML ELEMENTS
const logoutButton = document.getElementById("logout-button");
const menuContainer = document.getElementById("menu-container");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("error-message");

const itemSelect = document.getElementById("item-select");
const quantityInput = document.getElementById("quantity");
const totalDisplay = document.getElementById("total");

const orderForm = document.getElementById("order-form");
const nameInput = document.getElementById("customer-name");

const nameError = document.getElementById("name-error");
const quantityError = document.getElementById("quantity-error");

// MULTI-ITEM CART ELEMENTS

const addToCartButton = document.getElementById("add-to-cart");
const cartContainer = document.getElementById("cart-container");
const placeOrderButton = document.getElementById("place-order-button");

// CART DATA

let cart = getSavedCart();
const successMessage = document.getElementById("success-message");

const clearOrdersButton = document.getElementById("clear-orders");
const filterButtons = document.querySelectorAll(".filter-btn");

const themeToggle = document.getElementById("theme-toggle");
const toast = document.getElementById("toast");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");

const confirmationModal = document.getElementById("confirmation-modal");
const closeModal = document.getElementById("close-modal");
const modalOk = document.getElementById("modal-ok");
const modalMessage = document.getElementById("modal-message");

// DISPLAY FILTERED MENU

function updateMenu() {

    const searchText = searchInput.value.toLowerCase().trim();

    let filteredItems = menuItems.filter(item => {

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        const matchesSearch =
            item.name.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;

    });


    // PRICE SORTING

    if (sortSelect.value === "low-high") {

        filteredItems = [...filteredItems].sort(
            (a, b) => a.price - b.price
        );

    }

    else if (sortSelect.value === "high-low") {

        filteredItems = [...filteredItems].sort(
            (a, b) => b.price - a.price
        );

    }

    displayMenu(filteredItems);

}


// TOAST NOTIFICATION

let toastTimer;

function showToast() {

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);

}


// CONFIRMATION MODAL

function showConfirmationModal(customerName, itemName, total) {

    modalMessage.textContent =
        `Thank you, ${customerName}! Your order for ${itemName} has been received. Total Amount: ₹${total}`;

    confirmationModal.style.display = "flex";

}


function hideConfirmationModal() {

    confirmationModal.style.display = "none";

}


// CLOSE MODAL USING BUTTONS

closeModal.addEventListener("click", hideConfirmationModal);

modalOk.addEventListener("click", hideConfirmationModal);


// CLOSE MODAL BY CLICKING OUTSIDE

confirmationModal.addEventListener("click", event => {

    if (event.target === confirmationModal) {
        hideConfirmationModal();
    }

});


// CLOSE MODAL USING ESC KEY

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        hideConfirmationModal();
    }

});


// LOAD MENU

async function loadMenu() {

    loading.style.display = "block";

    try {

        menuItems = await fetchMenu();

        updateMenu();

        populateSelect(menuItems);

    }

    catch (error) {

        errorMessage.textContent =
            "Sorry! Menu could not be loaded.";

        console.error(error);

    }

    finally {

        loading.style.display = "none";

    }

}


// CATEGORY FILTERING

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectedCategory = button.dataset.category;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        updateMenu();

    });

});


// LIVE SEARCH WITH 300ms DEBOUNCE

searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {

        updateMenu();

    }, 300);

});


// PRICE SORTING EVENT

sortSelect.addEventListener("change", updateMenu);


// MENU BUTTON EVENT DELEGATION

menuContainer.addEventListener("click", event => {

    const button = event.target.closest("button[data-id]");

    if (!button) return;

    itemSelect.value = button.dataset.id;

    calculateBill();

    document.getElementById("order").scrollIntoView({
        behavior: "smooth"
    });

});


// BILL CALCULATION

function calculateBill() {

   const selectedItem = menuItems.find(item =>
    String(item.id) === itemSelect.value
);

    const quantity = Number(quantityInput.value);

    if (!selectedItem || !Number.isInteger(quantity) || quantity < 1) {

        totalDisplay.textContent = "0";

        return;

    }

    totalDisplay.textContent =
        calcTotal(selectedItem.price, quantity);

}

itemSelect.addEventListener("change", calculateBill);

quantityInput.addEventListener("input", calculateBill);

// MULTI-ITEM CART FUNCTIONALITY

function renderCart() {

    cartContainer.replaceChildren();

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Your cart is empty.";
        cartContainer.appendChild(emptyMessage);
    }

    cart.forEach(item => {

        const row = document.createElement("div");

        const itemName = document.createElement("p");
        itemName.textContent = `${item.name} - ₹${item.price}`;

        const quantityText = document.createElement("p");
        quantityText.textContent = `Quantity: ${item.quantity}`;

        const subtotal = document.createElement("p");
        subtotal.textContent = `Subtotal: ₹${(item.price * item.quantity).toFixed(2)}`;

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "-";

        decreaseButton.addEventListener("click", () => {
            if (item.quantity > 1) {
                item.quantity--;
            } else {
                cart = cart.filter(cartItem => cartItem.id !== item.id);
            }

            renderCart();
        });

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";

        increaseButton.addEventListener("click", () => {
            item.quantity++;
            renderCart();
        });

        row.append(
            itemName,
            quantityText,
            subtotal,
            decreaseButton,
            increaseButton
        );

        cartContainer.appendChild(row);

    });

    const grandTotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    totalDisplay.textContent = grandTotal.toFixed(2);
    saveCart(cart);
}


// ADD ITEM TO CART

addToCartButton.addEventListener("click", () => {

    const selectedItem = menuItems.find(item =>
        String(item.id) === itemSelect.value
    );

    const quantity = Number(quantityInput.value);

    if (!selectedItem) {
        successMessage.textContent = "Please select a food item.";
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        quantityError.textContent = "Enter a valid quantity.";
        return;
    }

    const existingItem = cart.find(item =>
        item.id === selectedItem.id
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: selectedItem.id,
            name: selectedItem.name,
            price: selectedItem.price,
            quantity: quantity
        });
    }

    successMessage.textContent = "Item added to cart!";

    quantityError.textContent = "";

    itemSelect.value = "";
    quantityInput.value = 1;

    renderCart();

});

// MULTI-ITEM ORDER PLACEMENT

orderForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    nameError.textContent = "";
    quantityError.textContent = "";
    successMessage.textContent = "";

    const customerName = nameInput.value.trim();

    if (!navigator.onLine) {
        successMessage.textContent = "Please check your internet connection.";
        return;
    }

    if (customerName.length < 3) {
        nameError.textContent = "Name must contain at least 3 characters.";
        return;
    }

    if (cart.length === 0) {
        successMessage.textContent = "Please add items to your cart first.";
        return;
    }

    placeOrderButton.disabled = true;
    placeOrderButton.textContent = "Placing Order...";

    try {

        const orderItems = cart.map(item => ({
            id: item.id,
            quantity: item.quantity
        }));

        const { data, error } = await supabase.rpc("place_order", {
            p_customer_name: customerName,
            p_items: orderItems
        });

        if (error) {
            throw error;
        }

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const newOrder = {
            name: customerName,
            items: cart.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            total: total,
            orderId: data,
            date: new Date().toLocaleString()
        };

        const orders = getSavedOrders();

        orders.push(newOrder);

        saveOrders(orders);

        cart = [];
        clearCart();
        renderCart();

        orderForm.reset();
        totalDisplay.textContent = "0.00";

        displayOrders(orders);

        successMessage.textContent =
            "Order placed successfully!";

        showToast();

        showConfirmationModal(
            customerName,
            "Multiple Items",
            total
        );

    } catch (error) {

        successMessage.textContent =
            "Unable to place order: " + error.message;

        console.error("Order error:", error);

    } finally {

        placeOrderButton.disabled = false;
        placeOrderButton.textContent = "Place Order";

    }

});

// CLEAR ORDERS

if (clearOrdersButton) {

    clearOrdersButton.addEventListener("click", () => {

        localStorage.removeItem("quickBiteOrders");

        displayOrders([]);

        successMessage.textContent =
            "All saved orders cleared.";

    });

}


// DARK AND LIGHT THEME

let currentTheme =
    localStorage.getItem("quickBiteTheme") || "dark";


function applyTheme(theme) {

    document.body.classList.toggle("dark-mode", theme === "dark");

    themeToggle.textContent =
        theme === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode";

}


// APPLY SAVED THEME

applyTheme(currentTheme);


// THEME BUTTON

themeToggle.addEventListener("click", () => {

    currentTheme = currentTheme === "dark" ? "light" : "dark";

    localStorage.setItem("quickBiteTheme", currentTheme);

    applyTheme(currentTheme);

});

// LOAD RECENT ORDERS FROM SUPABASE

async function loadRecentOrders() {

    const { data, error } = await supabase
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
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Unable to load orders:", error.message);
        return;
    }

    const orders = data.map(order => ({

        id: order.id,

        name: order.customer_name,

        items: order.order_items.map(item => ({
            name: item.item_name,
            price: Number(item.unit_price),
            quantity: item.quantity
        })),

        total: Number(order.total_amount),

        date: new Date(order.created_at).toLocaleString()

    }));

    displayOrders(orders);
}

// INITIALIZE APPLICATION

async function initializeApp() {

    const user = await requireAuth();

    if (!user) {
        return;
    }
    logoutButton.addEventListener("click", async () => {

    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error("Logout failed:", error.message);
        return;
    }

    window.location.replace("login.html");

});

    loadMenu();
renderCart();
await loadRecentOrders();

    if (filterButtons.length > 0) {
        filterButtons[0].classList.add("active");
    }

}

initializeApp();