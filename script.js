// QuickBite JavaScript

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

const ordersContainer = document.getElementById("orders-container");
const clearOrdersButton = document.getElementById("clear-orders");

let menuItems = [];
let selectedCategory = "All";


// 1. Fetch Menu Data

async function loadMenu() {

    loading.style.display = "block";

    try {

        const res = await fetch("./menu.json");

        if (!res.ok) {
            throw new Error("Unable to load menu.");
        }

        menuItems = await res.json();

        if (!Array.isArray(menuItems)) {
            throw new Error("Invalid menu data.");
        }

        menuItems = menuItems.filter(item =>
            item.available === true &&
            typeof item.name === "string" &&
            typeof item.price === "number" &&
            Number.isFinite(item.price) &&
            item.price >= 0
        );

        displayMenu();
        populateSelect();

    }

    catch (error) {

        errorMessage.textContent =
            "Sorry! Menu could not be loaded. Please refresh the page.";

        console.error(error);

    }

    finally {

        loading.style.display = "none";

    }
}


// 2. Display Menu Cards Dynamically

function displayMenu() {

    menuContainer.innerHTML = "";

    const filteredItems = menuItems.filter(item => {

        return selectedCategory === "All" ||
               item.category === selectedCategory;

    });

    filteredItems.forEach(item => {

        const card = document.createElement("article");

        card.className = "menu-card";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const category = document.createElement("p");
        category.textContent = item.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = "₹" + item.price;

        const button = document.createElement("button");

        button.className = "btn";
        button.textContent = "Order Now";

        button.addEventListener("click", () => {

            itemSelect.value = item.id;

            calculateBill();

            document.getElementById("order").scrollIntoView({
                behavior: "smooth"
            });

        });

        card.append(title, category, price, button);

        menuContainer.appendChild(card);

    });

    if (filteredItems.length === 0) {

        menuContainer.textContent = "No items available.";

    }

}


// 3. Category Filtering

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectedCategory = button.dataset.category;

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        displayMenu();

    });

});


// 4. Populate Food Selection

function populateSelect() {

    itemSelect.innerHTML = '<option value="">Select an item</option>';

    menuItems.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;

        option.textContent = item.name + " - ₹" + item.price;

        itemSelect.appendChild(option);

    });

}


// 5. Quick Bill Estimator

function calcTotal(price, qty) {

    return price * qty;

}


function calculateBill() {

    const selectedItem = menuItems.find(item =>
        item.id === Number(itemSelect.value)
    );

    const quantity = Number(quantityInput.value);

    if (!selectedItem || !Number.isInteger(quantity) || quantity < 1) {

        totalDisplay.textContent = "0";

        return;

    }

    const total = calcTotal(selectedItem.price, quantity);

    totalDisplay.textContent = total;

}


itemSelect.addEventListener("change", calculateBill);

quantityInput.addEventListener("input", calculateBill);


// 6. Load Recent Orders from LocalStorage

function displayOrders() {

    ordersContainer.innerHTML = "";

    const orders = JSON.parse(
        localStorage.getItem("quickBiteOrders") || "[]"
    );

    if (orders.length === 0) {

        ordersContainer.textContent = "No recent orders.";

        return;

    }

    orders.forEach(order => {

        const card = document.createElement("article");

        card.className = "order-card";

        const details = document.createElement("p");

        details.textContent =
            order.name + " ordered " +
            order.item + " x " +
            order.quantity + " | Total: ₹" +
            order.total;

        const date = document.createElement("small");

        date.textContent = order.date;

        card.append(details, date);

        ordersContainer.appendChild(card);

    });

}


// 7. Form Validation and Order Placement

orderForm.addEventListener("submit", function(event) {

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


    // Validate Name

    if (customerName.length < 3) {

        nameError.textContent =
            "Name must contain at least 3 characters.";

        isValid = false;

    }


    // Validate Quantity

    if (!Number.isInteger(quantity) || quantity < 1) {

        quantityError.textContent =
            "Quantity must be at least 1.";

        isValid = false;

    }


    // Validate Food Selection

    if (!selectedItem) {

        successMessage.textContent =
            "Please select a valid food item.";

        isValid = false;

    }


    if (!isValid) {

        return;

    }


    // Calculate Bill

    const total = calcTotal(selectedItem.price, quantity);


    // Create Order

    const newOrder = {

        name: customerName,

        item: selectedItem.name,

        quantity: quantity,

        total: total,

        date: new Date().toLocaleString()

    };


    // Save Order

    try {

        const orders = JSON.parse(
            localStorage.getItem("quickBiteOrders") || "[]"
        );

        if (!Array.isArray(orders)) {
            throw new Error("Invalid saved orders.");
        }

        orders.push(newOrder);

        localStorage.setItem(
            "quickBiteOrders",
            JSON.stringify(orders)
        );

        successMessage.textContent =
            "Order placed successfully! Total: ₹" + total;

        orderForm.reset();

        totalDisplay.textContent = "0";

        displayOrders();

    }

    catch (error) {

        successMessage.textContent =
            "Unable to save order. Please try again.";

        console.error(error);

    }

});


// 8. Clear Orders

clearOrdersButton.addEventListener("click", () => {

    localStorage.removeItem("quickBiteOrders");

    displayOrders();

    successMessage.textContent = "All saved orders cleared.";

});


// 9. Initialize Website

loadMenu();

displayOrders();

filterButtons[0].classList.add("active");