import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/useTheme";

function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";
    const Icon = isDark ? Moon : Sun;

    return (
        <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
        >
            <Icon size={18} aria-hidden="true" />
        </button>
    );
}

export default ThemeToggle;
