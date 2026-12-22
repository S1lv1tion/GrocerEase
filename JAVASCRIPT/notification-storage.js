const NOTIFICATION_STORAGE_PREFIX = "grocerEaseNotificationsV1:";
const LEGACY_GROCERY_STORAGE_PREFIX = "grocerEaseUserDataV1:";


function getStorageKey(userId) {
    if (typeof userId !== "string" || userId === "") {
        throw new Error("A signed-in account is required to access notifications.");
    }

    return NOTIFICATION_STORAGE_PREFIX + userId;
}


export function loadNotifications(userId) {
    const savedNotifications = localStorage.getItem(getStorageKey(userId));

    if (savedNotifications !== null) {
        const notifications = JSON.parse(savedNotifications);

        if (!Array.isArray(notifications)) {
            throw new Error("Saved notifications are invalid. Clear this site's browser data and try again.");
        }

        return notifications;
    }

    const legacyData = localStorage.getItem(LEGACY_GROCERY_STORAGE_PREFIX + userId);

    if (legacyData === null) {
        return [];
    }

    const data = JSON.parse(legacyData);
    const notifications = Array.isArray(data.notifications) ? data.notifications : [];

    if (notifications.length > 0) {
        saveNotifications(userId, notifications);
    }

    return notifications;
}


export function saveNotifications(userId, notifications) {
    localStorage.setItem(
        getStorageKey(userId),
        JSON.stringify(notifications)
    );
}
