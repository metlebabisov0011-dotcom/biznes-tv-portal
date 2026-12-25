"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { applyPortalTheme, getSavedTheme, PortalTheme } from "@/lib/theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<PortalTheme>("dark");

  useEffect(() => {
    const initial = getSavedTheme();
    setTheme(initial);
    applyPortalTheme(initial);

    const onThemeChange = (e: Event) => {
      const next = (e as CustomEvent<PortalTheme>).detail;
      if (next === "dark" || next === "light") setTheme(next);
    };

    window.addEventListener("btv-theme-change", onThemeChange);
    return () => window.removeEventListener("btv-theme-change", onThemeChange);
  }, []);

  const toggle = () => {
    const next: PortalTheme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyPortalTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="emp-btn-outline"
      title={theme === "dark" ? "Gündüz rejiminə keç" : "Gecə rejiminə keç"}
    >
      {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
      <span>{theme === "dark" ? "Gündüz" : "Gecə"}</span>
    </button>
  );
}
