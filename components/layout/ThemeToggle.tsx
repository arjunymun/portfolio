"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

export function ThemeToggle() {
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("theme");
      document.documentElement.classList.toggle(
        "dark",
        stored ? stored === "dark" : true,
      );
    } catch {
      document.documentElement.classList.add("dark");
    }
  }, []);

  return (
    <button
      aria-label="Toggle color theme"
      className="icon-button"
      title="Toggle color theme"
      onClick={() => {
        const root = document.documentElement;
        const nextIsDark = !root.classList.contains("dark");
        root.classList.toggle("dark", nextIsDark);

        try {
          window.localStorage.setItem("theme", nextIsDark ? "dark" : "light");
        } catch {
          // Storage blocked; theme still applies for the current session.
        }
      }}
      type="button"
    >
      <Moon className="theme-icon-light" size={16} aria-hidden="true" />
      <Sun className="theme-icon-dark" size={16} aria-hidden="true" />
    </button>
  );
}
