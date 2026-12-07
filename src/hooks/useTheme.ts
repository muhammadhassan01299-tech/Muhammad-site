import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";
const storageKey = "wali-theme";

function readTheme(): Theme {
  const current = document.documentElement.dataset.theme;
  return current === "light" ? "light" : "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#F5F7FA" : "#050609");
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // Storage can be disabled; the in-memory theme still works.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => current === "dark" ? "light" : "dark");
  }, []);

  return { theme, toggleTheme };
}
