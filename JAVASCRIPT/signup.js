import { createAccount, getCurrentUser, setCurrentSession } from "./auth-storage.js";

const signupForm = document.getElementById("signupForm");
const authMessage = document.getElementById("authMessage");

try {
    if (getCurrentUser()) {
        window.location.replace("index.html");
    }
} catch (error) {
    authMessage.textContent = error.message || "Unable to read the saved account.";
}

signupForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    authMessage.textContent = "";

    const submitButton = signupForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const username = document.getElementById("signupUsername").value;
        const email = document.getElementById("signupEmail").value;
        const password = document.getElementById("signupPassword").value;
        const user = await createAccount(username, email, password);

        setCurrentSession(user.id);
        window.location.replace("index.html");
    } catch (error) {
        authMessage.textContent = error.message || "Unable to create account. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
});
