document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const toggle = document.getElementById("theme-toggle");

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme) {
        root.dataset.theme = savedTheme;
    }

    function sendThemeToShiny() {
        if (!window.Shiny) {
            return;
        }

        Shiny.setInputValue(
            "dark_mode",
            root.dataset.theme === "dark",
            { priority: "event" }
        );
    }

    toggle?.addEventListener("click", () => {
        const isDark = root.dataset.theme === "dark";

        root.dataset.theme = isDark
            ? "light"
            : "dark";

        localStorage.setItem(
            "theme",
            root.dataset.theme
        );

        sendThemeToShiny();
    });

    document.addEventListener(
        "shiny:connected",
        sendThemeToShiny
    );
});


