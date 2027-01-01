import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      className="flex items-center justify-center
        h-10 w-10 rounded-xl border
        border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-800
        text-slate-700 dark:text-slate-200
        hover:bg-slate-100 dark:hover:bg-slate-700
        transition-colors"
    >
      {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
    </button>
  );
}

export default ThemeToggle;
