const USERS_STORAGE_KEY = "grocerEaseDemoUsersV1";
const SESSION_STORAGE_KEY = "grocerEaseDemoSessionV1";
const PASSWORD_HASH_ITERATIONS = 120000;


function bytesToHex(bytes) {
    return Array.from(bytes, function(byte) {
        return byte.toString(16).padStart(2, "0");
    }).join("");
}


function hexToBytes(hex) {
    if (typeof hex !== "string" || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
        throw new Error("Saved account credentials are invalid.");
    }

    return Uint8Array.from(hex.match(/.{2}/g), function(byte) {
        return Number.parseInt(byte, 16);
    });
}


function getStoredUsers() {
    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);

    if (savedUsers === null) {
        return [];
    }

    const users = JSON.parse(savedUsers);

    if (!Array.isArray(users) || users.some(function(user) {
        return !user ||
            typeof user.id !== "string" ||
            typeof user.username !== "string" ||
            typeof user.email !== "string" ||
            typeof user.passwordSalt !== "string" ||
            typeof user.passwordHash !== "string";
    })) {
        throw new Error("Saved account data is invalid. Clear this site's browser data and try again.");
    }

    return users;
}


async function hashPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error("Password hashing is unavailable. Open the site using HTTPS.");
    }

    const key = await window.crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const hash = await window.crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: PASSWORD_HASH_ITERATIONS,
            hash: "SHA-256"
        },
        key,
        256
    );

    return bytesToHex(new Uint8Array(hash));
}


function getRandomBytes(length) {
    if (!window.crypto || !window.crypto.getRandomValues) {
        throw new Error("Secure random values are unavailable in this browser.");
    }

    return window.crypto.getRandomValues(new Uint8Array(length));
}


export async function createAccount(username, email, password) {
    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedUsername.length < 3 || normalizedUsername.length > 32) {
        throw new Error("Username must be between 3 and 32 characters.");
    }

    if (!/^[^@\s]+@gmail\.com$/i.test(normalizedEmail)) {
        throw new Error("Please enter a valid Gmail address ending in @gmail.com.");
    }

    if (password.length < 8) {
        throw new Error("Use a password with at least 8 characters.");
    }

    const users = getStoredUsers();
    const usernameExists = users.some(function(user) {
        return user.username.toLowerCase() === normalizedUsername.toLowerCase();
    });
    const emailExists = users.some(function(user) {
        return user.email.toLowerCase() === normalizedEmail;
    });

    if (usernameExists) {
        throw new Error("That username is already registered in this browser.");
    }

    if (emailExists) {
        throw new Error("That Gmail address is already registered in this browser.");
    }

    const salt = getRandomBytes(16);
    const user = {
        id: bytesToHex(getRandomBytes(16)),
        username: normalizedUsername,
        email: normalizedEmail,
        passwordSalt: bytesToHex(salt),
        passwordHash: await hashPassword(password, salt)
    };

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users.concat(user)));
    return user;
}


export async function authenticateAccount(username, password) {
    const normalizedUsername = username.trim().toLowerCase();
    const user = getStoredUsers().find(function(account) {
        return account.username.toLowerCase() === normalizedUsername;
    });

    if (!user) {
        throw new Error("Username or password is incorrect.");
    }

    const passwordHash = await hashPassword(password, hexToBytes(user.passwordSalt));

    if (passwordHash !== user.passwordHash) {
        throw new Error("Username or password is incorrect.");
    }

    return user;
}


export function getCurrentUser() {
    const userId = sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (userId === null) {
        return null;
    }

    const user = getStoredUsers().find(function(account) {
        return account.id === userId;
    });

    if (!user) {
        clearCurrentSession();
        return null;
    }

    return user;
}


export function setCurrentSession(userId) {
    sessionStorage.setItem(SESSION_STORAGE_KEY, userId);
}


export function clearCurrentSession() {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
}
