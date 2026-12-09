import { useCallback, useState } from "react";
import ThemeContext from "./ThemeContext";

const THEME_STORAGE_KEY = "expense-tracker-theme";

function getInitialTheme() {
    let savedTheme;

    try {
        savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch (error) {
        console.error("Failed to read the saved theme preference:", error);
    }

    const theme = savedTheme === "dark" ? "dark" : "light";

    document.documentElement.dataset.theme = theme;
    return theme;
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme);

    const toggleTheme = useCallback(() => {
        const nextTheme = theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = nextTheme;
        setTheme(nextTheme);

        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (error) {
            console.error("Failed to save the theme preference:", error);
        }
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
