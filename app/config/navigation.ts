// BTV-SRS v3.0 (Fəsil 5, 17, 20 və Əlavə A) əsasında rol və icazə əsaslı menyu strukturu

export type PortalRole =
  | "bas_direktor"
  | "bas_redaktor"
  | "koordinator"
  | "rehber"
  | "isci"
  | "it";

export type PermissionKey =
  | "inventory.view"
  | "crm.view"
  | "attendance.balance.view"
  | "rbac.manage"
  | "export.data";

export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  section: "ÜMUMİ" | "PLANLAŞDIRMA" | "ÜNSİYYƏT" | "MƏLUMAT" | "İDARƏETMƏ";
  allowedRoles: PortalRole[];
  requiredPermission?: PermissionKey;
}

export const PORTAL_NAV_ITEMS: NavMenuItem[] = [
  // ÜMUMİ
  {
    id: "home",
    label: "Əsas Səhifə",
    href: "/",
    section: "ÜMUMİ",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci", "it"],
  },
  {
    id: "tasks",
    label: "Tapşırıqlarım",
    href: "/tapsiriqlar",
    section: "ÜMUMİ",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci", "it"],
  },
  {
    id: "reports",
    label: "Hesabatım",
    href: "/hesabatlar",
    section: "ÜMUMİ",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci", "it"],
  },
  {
    id: "kpi",
    label: "Mənim KPI",
    href: "/kpi",
    section: "ÜMUMİ",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci", "it"],
  },

  // PLANLAŞDIRMA
  {
    id: "shoots",
    label: "Çəkiliş və layihələr",
    href: "/cekilisler",
    section: "PLANLAŞDIRMA",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci"],
  },
  {
    id: "attendance",
    label: "Davamiyyət",
    href: "/davamiyyet",
    section: "PLANLAŞDIRMA",
    allowedRoles: ["bas_direktor", "koordinator", "rehber", "isci", "it"],
  },

  // ÜNSİYYƏT
  {
    id: "requests",
    label: "Sorğular",
    href: "/sorgular",
    section: "ÜNSİYYƏT",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci", "it"],
  },
  {
    id: "documents",
    label: "Sənədlər",
    href: "/senedler",
    section: "ÜNSİYYƏT",
    allowedRoles: ["bas_direktor", "bas_redaktor", "koordinator", "rehber", "isci"],
  },

  // MƏLUMAT
  {
    id: "inventory",
    label: "İnventar",
    href: "/inventar",
    section: "MƏLUMAT",
    allowedRoles: ["bas_direktor", "koordinator", "rehber", "it"],
    requiredPermission: "inventory.view",
  },
  {
    id: "crm",
    label: "CRM",
    href: "/crm",
    section: "MƏLUMAT",
    allowedRoles: ["bas_direktor", "koordinator", "rehber"],
    requiredPermission: "crm.view",
  },

  // İDARƏETMƏ
  {
    id: "rbac",
    label: "Rol və Səlahiyyətlər",
    href: "/admin/rollar",
    section: "İDARƏETMƏ",
    allowedRoles: ["bas_direktor"],
    requiredPermission: "rbac.manage",
  },
];

export function getVisibleNavItems(
  role: PortalRole,
  grantedPermissions: PermissionKey[] = []
): NavMenuItem[] {
  return PORTAL_NAV_ITEMS.filter((item) => {
    const roleAllowed = item.allowedRoles.includes(role);
    if (!roleAllowed) return false;

    if (item.requiredPermission) {
      return (
        role === "bas_direktor" ||
        grantedPermissions.includes(item.requiredPermission)
      );
    }

    return true;
  });
}