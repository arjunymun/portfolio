"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

export function ThemeToggle() {
  useEffect(() => {
    // Client-rendered error pages do not execute the layout's prepaint script.
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    try {
      const stored = window.localStorage.getItem("theme");
      document.documentElement.classList.toggle(
        "dark",
        stored ? stored === "dark" : prefersDark,
      );
    } catch (error) {
      console.warn("Theme preference could not be restored.", error);
      document.documentElement.classList.toggle("dark", prefersDark);
    }
  }, []);

  return (
    <button
      aria-label="Toggle color theme"
      className="studio-theme-toggle"
      title="Toggle color theme"
      onClick={() => {
        const root = document.documentElement;
        const nextIsDark = !root.classList.contains("dark");
        root.classList.toggle("dark", nextIsDark);

        try {
          window.localStorage.setItem("theme", nextIsDark ? "dark" : "light");
        } catch (error) {
          console.warn(
            "Theme preference could not be saved; the current selection is still applied.",
            error,
          );
        }
      }}
      type="button"
    >
      <Moon className="h-4 w-4 dark:hidden" />
      <Sun className="hidden h-4 w-4 dark:block" />
    </button>
  );
}
