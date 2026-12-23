// Main Application Module
import { supabase } from "./supabaseClient.js";
import { fetchMenu } from "./api.js";
import { requireAuth } from "./authGuard.js";
import {
    calcTotal,
    getSavedOrders,
    saveOrders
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


// ORDER PLACEMENT

orderForm.addEventListener("submit", event => {

    event.preventDefault();

    nameError.textContent = "";
    quantityError.textContent = "";
    successMessage.textContent = "";

    const customerName = nameInput.value.trim();

    const quantity = Number(quantityInput.value);

    const selectedItem = menuItems.find(item =>
        item.id === Number(itemSelect.value)
    );

    let isValid = true;


    // NAME VALIDATION

    if (customerName.length < 3) {

        nameError.textContent =
            "Name must contain at least 3 characters.";

        isValid = false;

    }


    // QUANTITY VALIDATION

    if (!Number.isInteger(quantity) || quantity < 1) {

        quantityError.textContent =
            "Quantity must be at least 1.";

        isValid = false;

    }


    // FOOD VALIDATION

    if (!selectedItem) {

        successMessage.textContent =
            "Please select a valid food item.";

        isValid = false;

    }


    if (!isValid) return;


    // CALCULATE TOTAL

    const total = calcTotal(selectedItem.price, quantity);


    // CREATE NEW ORDER

    const newOrder = {

        name: customerName,

        item: selectedItem.name,

        quantity: quantity,

        total: total,

        date: new Date().toLocaleString()

    };


    // SAVE ORDER

    try {

        const orders = getSavedOrders();

        orders.push(newOrder);

        saveOrders(orders);


        // SHOW NOTIFICATION

        showToast();


        // SHOW ORDER CONFIRMATION

        successMessage.textContent = "✓ Order Received Successfully!";

showConfirmationModal(customerName, selectedItem.name, total);


        // RESET FORM

        orderForm.reset();

        totalDisplay.textContent = "0";


        // UPDATE RECENT ORDERS

        displayOrders(orders);

    }

    catch (error) {

        successMessage.textContent =
            "Unable to save order.";

        console.error(error);

    }

});


// CLEAR ORDERS

clearOrdersButton.addEventListener("click", () => {

    localStorage.removeItem("quickBiteOrders");

    displayOrders([]);

    successMessage.textContent =
        "All saved orders cleared.";

});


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

    displayOrders(getSavedOrders());

    if (filterButtons.length > 0) {
        filterButtons[0].classList.add("active");
    }

}

initializeApp();