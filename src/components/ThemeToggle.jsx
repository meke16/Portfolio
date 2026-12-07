import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem("portfolio-theme") || "dark";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  const light = theme === "light";
  return (
    <button
      type="button"
      onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
      className="theme-toggle fixed right-4 top-4 z-[70] flex h-9 w-9 items-center justify-center rounded-full border border-fg/10 bg-surface/80 text-fg-muted shadow-lg backdrop-blur-xl transition hover:border-accent/50 hover:text-accent"
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      title={light ? "Dark mode" : "Light mode"}
    >
      {light ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}
