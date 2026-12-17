// UI Module

export function displayMenu(menuItems) {

    const menuContainer = document.getElementById("menu-container");

    menuContainer.innerHTML = "";

    const cards = menuItems.map(({ id, name, category, price }) => `

        <article class="menu-card">

            <h3>${name}</h3>

            <p>${category}</p>

            <p class="price">₹${price}</p>

            <button class="btn" data-id="${id}">
                Order Now
            </button>

            <a href="details.html?id=${id}" class="btn">
                View Details
            </a>

        </article>

    `);

    menuContainer.innerHTML = cards.join("");

    if (menuItems.length === 0) {
        menuContainer.textContent = "No items available.";
    }

}


export function populateSelect(menuItems) {

    const itemSelect = document.getElementById("item-select");

    itemSelect.innerHTML = '<option value="">Select an item</option>';

    menuItems.forEach(({ id, name, price }) => {

        const option = document.createElement("option");

        option.value = id;

        option.textContent = `${name} - ₹${price}`;

        itemSelect.appendChild(option);

    });

}


export function displayOrders(orders) {

    const ordersContainer = document.getElementById("orders-container");

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {
        ordersContainer.textContent = "No recent orders.";
        return;
    }

    const orderList = document.createElement("ul");

    orders.forEach(order => {

        const listItem = document.createElement("li");

        listItem.textContent =
            `${order.name} ordered ${order.quantity} x ${order.item} = ₹${order.total} (${order.date})`;

        orderList.appendChild(listItem);

    });

    ordersContainer.appendChild(orderList);

}