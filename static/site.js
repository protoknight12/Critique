// Mobile menu: the Menu button opens/closes the nav links + search panel.
document.querySelectorAll(".menu-toggle").forEach((button) => {
    const menu = document.getElementById(button.getAttribute("aria-controls"));
    button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(open));
        menu.classList.toggle("open", open);
    });
});
