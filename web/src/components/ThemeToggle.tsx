import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Alternar tema"
      className="relative h-10 w-10 rounded-xl glass flex items-center justify-center
                 hover:scale-105 active:scale-95 transition-transform duration-200"
    >
      <Sun
        size={18}
        className={`absolute transition-all duration-300 ${
          isDark ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100 text-amber-500"
        }`}
      />
      <Moon
        size={18}
        className={`absolute transition-all duration-300 ${
          isDark ? "opacity-100 rotate-0 scale-100 text-brand-300" : "opacity-0 -rotate-90 scale-50"
        }`}
      />
    </button>
  );
}
