// UI Module

export function displayMenu(menuItems) {

    const menuContainer = document.getElementById("menu-container");

    menuContainer.textContent = "";

    if (menuItems.length === 0) {
        menuContainer.textContent = "No items available.";
        return;
    }

    menuItems.forEach(({ id, name, category, price }) => {

        const card = document.createElement("article");
        card.className = "menu-card";

        const heading = document.createElement("h3");
        heading.textContent = name;

        const categoryText = document.createElement("p");
        categoryText.textContent = category;

        const priceText = document.createElement("p");
        priceText.className = "price";
        priceText.textContent = `₹${price}`;

        const orderButton = document.createElement("button");
        orderButton.className = "btn";
        orderButton.textContent = "Order Now";
        orderButton.dataset.id = id;

        const detailsLink = document.createElement("a");
        detailsLink.className = "btn";
        detailsLink.textContent = "View Details";
        detailsLink.href = `details.html?id=${encodeURIComponent(id)}`;

        card.appendChild(heading);
        card.appendChild(categoryText);
        card.appendChild(priceText);
        card.appendChild(orderButton);
        card.appendChild(detailsLink);

        menuContainer.appendChild(card);

    });

}


export function populateSelect(menuItems) {

    const itemSelect = document.getElementById("item-select");

    itemSelect.textContent = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select an item";

    itemSelect.appendChild(defaultOption);

    menuItems.forEach(({ id, name, price }) => {

        const option = document.createElement("option");

        option.value = id;
        option.textContent = `${name} - ₹${price}`;

        itemSelect.appendChild(option);

    });

}


export function displayOrders(orders) {

    const ordersContainer = document.getElementById("orders-container");

    if (!ordersContainer) {
        console.error("orders-container element not found!");
        return;
    }

    ordersContainer.replaceChildren();

    if (!orders || orders.length === 0) {
        ordersContainer.textContent = "No recent orders.";
        return;
    }

    const orderList = document.createElement("ul");

    orders.forEach(order => {

        const listItem = document.createElement("li");

        const customer = document.createElement("h3");
        customer.textContent = `Customer: ${order.name}`;

        listItem.appendChild(customer);

        if (Array.isArray(order.items)) {

            order.items.forEach(item => {

                const details = document.createElement("p");

                details.textContent =
                    `${item.quantity} x ${item.name} - ₹${(
                        item.price * item.quantity
                    ).toFixed(2)}`;

                listItem.appendChild(details);

            });

        }

        const total = document.createElement("p");
        total.textContent = `Total: ₹${Number(order.total).toFixed(2)}`;

        const date = document.createElement("p");
        date.textContent = `Date: ${order.date}`;

        listItem.append(total, date);

        if (order.id) {

            const receiptButton = document.createElement("button");

            receiptButton.textContent = "View Receipt";

            receiptButton.addEventListener("click", () => {
                window.location.href =
                    `receipt.html?id=${encodeURIComponent(order.id)}`;
            });

            listItem.appendChild(receiptButton);

        }

        orderList.appendChild(listItem);

    });

    ordersContainer.appendChild(orderList);

}