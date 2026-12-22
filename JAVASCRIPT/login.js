import { authenticateAccount, getCurrentUser, setCurrentSession } from "./auth-storage.js";

const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");

try {
    if (getCurrentUser()) {
        window.location.replace("index.html");
    }
} catch (error) {
    authMessage.textContent = error.message || "Unable to read the saved account.";
}

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    authMessage.textContent = "";

    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const username = document.getElementById("loginUsername").value;
        const password = document.getElementById("loginPassword").value;
        const user = await authenticateAccount(username, password);

        setCurrentSession(user.id);
        window.location.replace("index.html");
    } catch (error) {
        authMessage.textContent = error.message || "Unable to log in. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
});
