import { clearCurrentSession, getCurrentUser } from "./auth-storage.js";
import { loadGroceryData, saveGroceryData } from "./grocery-storage.js";
import { loadNotifications, saveNotifications } from "./notification-storage.js";

let activeUser = null;

try {
    activeUser = getCurrentUser();
} catch (error) {
    console.error("Unable to load the local account:", error);
    window.location.replace("login.html");
}

if (!activeUser) {
    window.location.replace("login.html");
} else {
    const userId = activeUser.id;

    const appContent = document.getElementById("appContent");
    const appMessage = document.getElementById("appMessage");
    const logoutButton = document.getElementById("logoutButton");

    const groceryForm = document.getElementById("groceryForm");
    const itemName = document.getElementById("itemName");
    const itemQuantity = document.getElementById("itemQuantity");
    const itemPrice = document.getElementById("itemPrice");
    const groceryList = document.getElementById("groceryList");
    const itemCount = document.getElementById("itemCount");

    const totalAmount = document.getElementById("totalAmount");
    const purchasedAmount = document.getElementById("purchasedAmount");
    const remainingAmount = document.getElementById("remainingAmount");
    const budgetLimit = document.getElementById("budgetLimit");
    const budgetProgress = document.getElementById("budgetProgress");
    const budgetMessage = document.getElementById("budgetMessage");
    const saveBudgetButton = document.getElementById("saveBudgetButton");

    const notificationWidget = document.getElementById("notificationWidget");
    const notificationButton = document.getElementById("notificationButton");
    const notificationCount = document.getElementById("notificationCount");
    const notificationsPanel = document.getElementById("notificationsPanel");
    const notificationsList = document.getElementById("notificationsList");
    const emptyNotifications = document.getElementById("emptyNotifications");
    const clearNotificationsButton = document.getElementById("clearNotificationsButton");

    const currentDate = document.getElementById("currentDate");
    const currentTime = document.getElementById("currentTime");

    const dateFormatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    const timeFormatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "medium"
    });

    let groceryItems = [];
    let notifications = [];

    try {
        const savedGroceryData = loadGroceryData(userId);
        groceryItems = savedGroceryData.groceryItems;
        budgetLimit.value = savedGroceryData.budget;
        notifications = loadNotifications(userId);
    } catch (error) {
        console.error("Unable to load saved grocery information:", error);
        appMessage.textContent = error.message || "Unable to load saved grocery information.";
    }

    appContent.hidden = false;
    notificationWidget.hidden = false;
    logoutButton.hidden = false;

    function updateClock() {
        const now = new Date();
        const timestamp = now.toISOString();

        currentDate.textContent = dateFormatter.format(now);
        currentDate.dateTime = timestamp;
        currentTime.textContent = timeFormatter.format(now);
        currentTime.dateTime = timestamp;
    }


    function formatDateTime(timestamp) {
        if (typeof timestamp !== "string") {
            return "";
        }

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        return dateTimeFormatter.format(date);
    }


    function saveData() {
        try {
            saveGroceryData(userId, groceryItems, budgetLimit.value);
            saveNotifications(userId, notifications);
            appMessage.textContent = "";
            return true;
        } catch (error) {
            console.error("Unable to save grocery information:", error);
            appMessage.textContent = "Your browser could not save this data. Check its storage settings and try again.";
            return false;
        }
    }


    function addNotification(message) {
        notifications.push({
            message: message,
            createdAt: new Date().toISOString()
        });
        notifications = notifications.slice(-50);
    }


    function renderNotifications() {
        notificationsList.innerHTML = "";
        notificationCount.textContent = String(notifications.length);
        emptyNotifications.hidden = notifications.length > 0;

        notifications.slice().reverse().forEach(function(notification) {
            const entry = document.createElement("li");
            const message = document.createElement("p");
            const timestamp = document.createElement("time");
            const formattedTime = formatDateTime(notification.createdAt);

            message.textContent = notification.message;
            timestamp.textContent = formattedTime;

            if (formattedTime) {
                timestamp.dateTime = notification.createdAt;
            }

            entry.appendChild(message);
            entry.appendChild(timestamp);
            notificationsList.appendChild(entry);
        });
    }


    function displayGroceries() {
        groceryList.innerHTML = "";
        itemCount.textContent =
            groceryItems.length + (groceryItems.length === 1 ? " item" : " items");

        if (groceryItems.length === 0) {
            groceryList.innerHTML = `
                <div class="empty-message">
                    <h4>Your grocery list is empty.</h4>
                    <p>Add your first grocery item to get started.</p>
                </div>
            `;
        }

        groceryItems.forEach(function(item, index) {
            const card = document.createElement("div");
            card.className = "grocery-card";

            const details = document.createElement("div");
            details.className = "grocery-details";

            const name = document.createElement("h4");
            name.textContent = item.name;

            const information = document.createElement("p");
            information.textContent =
                "Quantity: " + item.quantity +
                " | Unit Price: ₹" + Number(item.price).toFixed(2);

            details.appendChild(name);
            details.appendChild(information);

            const timestamps = [];
            const addedAt = formatDateTime(item.addedAt);
            const purchasedAt = formatDateTime(item.purchasedAt);

            if (addedAt) {
                timestamps.push("Added " + addedAt);
            }

            if (purchasedAt) {
                timestamps.push("Purchased " + purchasedAt);
            }

            if (timestamps.length > 0) {
                const timestampElement = document.createElement("p");
                timestampElement.className = "grocery-timestamp";
                timestampElement.textContent = timestamps.join(" · ");
                details.appendChild(timestampElement);
            }

            const subtotalElement = document.createElement("div");
            subtotalElement.className = "grocery-subtotal";
            subtotalElement.textContent =
                "₹" + (Number(item.quantity) * Number(item.price)).toFixed(2);

            const status = document.createElement("span");
            status.className = item.purchased
                ? "item-status purchased"
                : "item-status pending";
            status.textContent = item.purchased ? "Purchased" : "Pending";

            const actions = document.createElement("div");
            actions.className = "grocery-actions";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-button";
            editButton.addEventListener("click", function() {
                editItem(index);
            });

            const purchaseButton = document.createElement("button");
            purchaseButton.textContent = item.purchased ? "Undo" : "Mark Purchased";
            purchaseButton.className = "purchase-button";
            purchaseButton.addEventListener("click", function() {
                togglePurchased(index);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.addEventListener("click", function() {
                deleteItem(index);
            });

            actions.appendChild(editButton);
            actions.appendChild(purchaseButton);
            actions.appendChild(deleteButton);

            card.appendChild(details);
            card.appendChild(subtotalElement);
            card.appendChild(status);
            card.appendChild(actions);
            groceryList.appendChild(card);
        });

        updateBudgetTracker();
    }


    function editItem(index) {
        const item = groceryItems[index];
        const newName = prompt("Enter item name:", item.name);

        if (newName === null) return;

        if (newName.trim() === "") {
            alert("Item name cannot be empty.");
            return;
        }

        const newQuantity = prompt("Enter quantity:", item.quantity);

        if (newQuantity === null) return;

        const quantity = Number(newQuantity);

        if (!Number.isFinite(quantity) || quantity <= 0) {
            alert("Please enter a valid positive quantity.");
            return;
        }

        const newPrice = prompt("Enter price per unit:", item.price);

        if (newPrice === null) return;

        const price = Number(newPrice);

        if (!Number.isFinite(price) || price <= 0) {
            alert("Please enter a valid positive price.");
            return;
        }

        item.name = newName.trim();
        item.quantity = quantity;
        item.price = price;

        saveData();
        displayGroceries();
    }


    function togglePurchased(index) {
        groceryItems[index].purchased = !groceryItems[index].purchased;
        groceryItems[index].purchasedAt = groceryItems[index].purchased
            ? new Date().toISOString()
            : null;

        if (groceryItems[index].purchased) {
            addNotification("Marked " + groceryItems[index].name + " as purchased.");
        }

        saveData();
        renderNotifications();
        displayGroceries();
    }


    function deleteItem(index) {
        const confirmation = confirm("Are you sure you want to delete this item?");

        if (confirmation) {
            groceryItems.splice(index, 1);
            saveData();
            displayGroceries();
        }
    }


    function updateBudgetTracker() {
        let total = 0;
        let purchased = 0;

        groceryItems.forEach(function(item) {
            const subtotal = Number(item.quantity) * Number(item.price);
            total += subtotal;

            if (item.purchased) {
                purchased += subtotal;
            }
        });

        const budget = Number(budgetLimit.value);

        totalAmount.textContent = "₹" + total.toFixed(2);
        purchasedAmount.textContent = "₹" + purchased.toFixed(2);

        if (
            budgetLimit.value.trim() === "" ||
            !Number.isFinite(budget) ||
            budget <= 0
        ) {
            remainingAmount.textContent = "₹0.00";
            budgetProgress.style.width = "0%";
            budgetMessage.textContent = "Enter your budget to track your spending.";
            budgetMessage.classList.remove("warning");
            return;
        }

        const remaining = budget - purchased;
        remainingAmount.textContent = "₹" + remaining.toFixed(2);
        budgetProgress.style.width = Math.min((purchased / budget) * 100, 100) + "%";

        if (purchased > budget) {
            budgetMessage.textContent =
                "You have exceeded your budget by ₹" + (purchased - budget).toFixed(2) + ".";
            budgetMessage.classList.add("warning");
        } else {
            budgetMessage.textContent =
                "You have ₹" + remaining.toFixed(2) + " remaining in your budget.";
            budgetMessage.classList.remove("warning");
        }
    }


    groceryForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = itemName.value.trim();
        const quantity = Number(itemQuantity.value);
        const price = Number(itemPrice.value);

        if (name === "") {
            alert("Please enter a grocery item name.");
            return;
        }

        if (!Number.isFinite(quantity) || quantity <= 0) {
            alert("Please enter a valid positive quantity.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            alert("Please enter a valid positive price.");
            return;
        }

        groceryItems.push({
            name: name,
            quantity: quantity,
            price: price,
            purchased: false,
            addedAt: new Date().toISOString(),
            purchasedAt: null
        });
        addNotification("Added " + name + " to your grocery list.");

        saveData();
        renderNotifications();
        displayGroceries();
        groceryForm.reset();
        itemName.focus();
    });


    saveBudgetButton.addEventListener("click", function() {
        const budget = Number(budgetLimit.value);

        if (
            budgetLimit.value.trim() === "" ||
            !Number.isFinite(budget) ||
            budget <= 0
        ) {
            alert("Please enter a valid positive budget.");
            return;
        }

        saveData();
        updateBudgetTracker();
    });


    notificationButton.addEventListener("click", function() {
        notificationsPanel.hidden = !notificationsPanel.hidden;
        notificationButton.setAttribute("aria-expanded", String(!notificationsPanel.hidden));
    });


    clearNotificationsButton.addEventListener("click", function() {
        notifications = [];
        saveData();
        renderNotifications();
    });


    logoutButton.addEventListener("click", function() {
        clearCurrentSession();
        window.location.replace("login.html");
    });


    updateClock();
    window.setInterval(updateClock, 1000);
    renderNotifications();
    displayGroceries();
}
