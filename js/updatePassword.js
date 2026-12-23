import { supabase } from "./supabaseClient.js";

const form = document.getElementById("update-password-form");
const message = document.getElementById("password-message");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newPassword = document.getElementById("new-password").value;

    message.textContent = "Updating password...";

    const { error } = await supabase.auth.updateUser({
        password: newPassword
    });

    if (error) {
        message.textContent = error.message;
        return;
    }

    message.textContent = "Password updated successfully!";

    setTimeout(() => {
        window.location.href = "login.html";
    }, 2000);
});