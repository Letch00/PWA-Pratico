import { useContext } from "react";
import { ThemeContext } from "../../contexts/ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <button
      type="button"
      className="btn btn-outline-secondary btn-sm text-nowrap"
      onClick={toggleTheme}
    >
      {theme === "light" ? "🌙 Tema escuro" : "☀️ Tema claro"}
    </button>
  );
}
