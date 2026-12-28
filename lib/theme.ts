export type PortalTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "btv_portal_theme_v1";

export function getSavedTheme(): PortalTheme {
  if (typeof window === "undefined") return "light";
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === "dark" || val === "light") return val;
    return "light";
  } catch {
    return "light";
  }
}

export function applyPortalTheme(theme: PortalTheme): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.dispatchEvent(new CustomEvent("btv-theme-change", { detail: theme }));
  } catch {
    // ignore storage errors
  }
}
