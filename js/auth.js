// Supabase Authentication Module

import { supabase } from "./supabaseClient.js";

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const authMessage = document.getElementById("auth-message");
const forgotPasswordButton =
    document.getElementById("forgot-password");

// CUSTOMER LOGIN

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    authMessage.textContent = "Logging in...";

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    authMessage.textContent = "Login successful!";

    window.location.href = "index.html";

});
// RESET PASSWORD

export async function resetPassword(email) {

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
       redirectTo: "http://127.0.0.1:5500/update-password.html"
    });

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    authMessage.textContent =
        "Password reset email sent. Check your inbox.";

}

// CUSTOMER SIGN UP

signupForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    authMessage.textContent = "Creating your account...";

    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;

    const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        emailRedirectTo: "http://127.0.0.1:5500/login.html"
    }
});

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    if (data.session) {

        authMessage.textContent = "Account created successfully!";

        window.location.href = "index.html";

    } else {

        authMessage.textContent =
            "Account created! Please check your email to confirm your account.";

    }

});
// FORGOT PASSWORD BUTTON

forgotPasswordButton.addEventListener("click", async () => {

    const email = document.getElementById("login-email").value.trim();

    if (!email) {
        authMessage.textContent = "Please enter your email first.";
        return;
    }

    await resetPassword(email);

});