// Sign up / log in for the read-only GitHub Pages build (only loaded when STATIC_SITE is on).
// There is no server there, so accounts live in this browser's localStorage: a demo, not real security.
// Rules match validate_signup() in app.py. The Flask app does real, server-side auth.
(() => {
    const USERS_KEY = "critique.users";
    const SESSION_KEY = "critique.user";
    // Built-in admin, same login as db.py: admin@example.com / critique-admin
    const ADMIN = {
        name: "Critique Admin", email: "admin@example.com", role: "admin",
        hash: "93aa3c4889fc1c449586c2d7eb2bcf937ad9699cafd3aa04ad2c100c9a8f4c5f",
    };
    const home = document.body.dataset.home || "/";

    const read = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    };
    const write = (key, value) => {
        try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
    };

    async function hash(email, password) {
        const data = new TextEncoder().encode(`critique-demo:${email.toLowerCase()}:${password}`);
        const digest = await crypto.subtle.digest("SHA-256", data);
        return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }

    const allUsers = () => [ADMIN, ...read(USERS_KEY, [])];
    const findUser = (email) => allUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());

    function logIn(user) {
        write(SESSION_KEY, { name: user.name, email: user.email, role: user.role });
        location.href = home;
    }

    function showError(form, message) {
        const box = form.parentElement.querySelector("[data-form-error]");
        box.textContent = message;
        box.hidden = false;
    }

    async function signUp(form) {
        const field = (n) => form.elements.namedItem(n).value;
        const name = field("name").trim();
        const email = field("email").trim();
        const password = field("password");
        if (name.length < 1 || name.length > 100) return showError(form, "Name must be 1-100 characters.");
        if (!email.includes("@") || email.length > 254) return showError(form, "Enter a valid email address.");
        if (password.length < 8 || password.length > 1024) return showError(form, "Password must be at least 8 characters.");
        if (findUser(email)) return showError(form, "An account with that email already exists.");
        const user = { name, email, role: "user", hash: await hash(email, password) };
        if (!write(USERS_KEY, [...read(USERS_KEY, []), user])) {
            return showError(form, "This browser blocks saving data, so demo accounts can't be created here.");
        }
        logIn(user);
    }

    async function logInForm(form) {
        const email = form.elements.namedItem("email").value.trim();
        const user = findUser(email);
        if (!user || user.hash !== await hash(email, form.elements.namedItem("password").value)) {
            return showError(form, "Email or password is incorrect.");
        }
        logIn(user);
    }

    document.querySelectorAll("form[data-demo-auth]").forEach((form) => {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            (form.dataset.demoAuth === "signup" ? signUp : logInForm)(form);
        });
    });

    // Header and page bits: [data-auth="in"] shows when logged in, [data-auth="out"] when not.
    const current = read(SESSION_KEY, null);
    document.querySelectorAll("[data-auth]").forEach((el) => {
        el.hidden = (el.dataset.auth === "in") !== Boolean(current);
    });
    if (current) {
        document.querySelectorAll("[data-user-name]").forEach((el) => {
            el.textContent = current.name + (current.role === "admin" ? " (admin)" : "");
        });
    }
    document.querySelectorAll("[data-logout]").forEach((button) => {
        button.addEventListener("click", () => {
            try { localStorage.removeItem(SESSION_KEY); } catch { /* nothing stored */ }
            location.href = home;
        });
    });
})();
