import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import "./theme-toggle.css";

type ThemeToggleProps = {
  className?: string;
  size?: "sm" | "md";
};

export function ThemeToggle({ className = "", size = "md" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle theme-toggle--${size}${className ? ` ${className}` : ""}`}
      title={label}
      aria-label={label}
    >
      {isDark ? <Sun strokeWidth={2} aria-hidden /> : <Moon strokeWidth={2} aria-hidden />}
    </button>
  );
}
