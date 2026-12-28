export type PortalTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "btv_portal_theme_v1";

// Portal yalnız açıq rejimdə işləyir (köhnə portalın rəngləri).
export function getSavedTheme(): PortalTheme {
  return "light";
}

export function applyPortalTheme(_theme: PortalTheme): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", "light");
  document.documentElement.classList.remove("dark");
}
