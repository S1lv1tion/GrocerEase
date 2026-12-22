const GROCERY_STORAGE_PREFIX = "grocerEaseUserDataV1:";


function getStorageKey(userId) {
    if (typeof userId !== "string" || userId === "") {
        throw new Error("A signed-in account is required to access grocery data.");
    }

    return GROCERY_STORAGE_PREFIX + userId;
}


export function loadGroceryData(userId) {
    const savedData = localStorage.getItem(getStorageKey(userId));

    if (savedData === null) {
        return {
            groceryItems: [],
            budget: ""
        };
    }

    const data = JSON.parse(savedData);

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Saved grocery data is invalid. Clear this site's browser data and try again.");
    }

    if (data.groceryItems !== undefined && !Array.isArray(data.groceryItems)) {
        throw new Error("Saved grocery list is invalid. Clear this site's browser data and try again.");
    }

    if (data.budget !== undefined && typeof data.budget !== "string") {
        throw new Error("Saved budget is invalid. Clear this site's browser data and try again.");
    }

    return {
        groceryItems: data.groceryItems || [],
        budget: data.budget || ""
    };
}


export function saveGroceryData(userId, groceryItems, budget) {
    localStorage.setItem(
        getStorageKey(userId),
        JSON.stringify({
            groceryItems: groceryItems,
            budget: budget
        })
    );
}
