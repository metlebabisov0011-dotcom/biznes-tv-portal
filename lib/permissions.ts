export type PortalRole = "bas_admin" | "bas_direktor" | "departament_rehberi" | "koordinator" | "emekdas";
export type AccessLevel = "none" | "view" | "edit" | "approve" | "full";
export interface RoleCapabilities { canViewAllTasks: boolean; canAssignTasks: boolean; canEditBroadcast: boolean; canApproveRequests: boolean; canSignDocuments: boolean; canManageInventory: boolean; canExportCsv: boolean; canDeleteRecords: boolean; canAuditStructure: boolean; canManageRbac: boolean; }

// Portalın sabit departament siyahısı (hər birinin öz Departament Rəhbəri ola bilər)
export const DEPARTMENTS = [
  "Sosial media marketinq",
  "Redaksiya",
  "Yaradıcı",
  "Satış mühasibatlıq",
  "İT",
  "Əməliyyatlar koordinatoru",
] as const;
export type Department = (typeof DEPARTMENTS)[number];

// Departament rəhbəri + bas_direktor/bas_admin tələb edən iki pilləli təsdiq statusları
export type ApprovalStage = "PENDING_DEPARTMENT" | "PENDING_DIRECTOR" | "APPROVED" | "REJECTED";

export function getApprovalStageLabel(stage: ApprovalStage): string {
  switch (stage) {
    case "PENDING_DEPARTMENT":
      return "Departament rəhbərinin təsdiqini gözləyir";
    case "PENDING_DIRECTOR":
      return "Baş direktorun təsdiqini gözləyir";
    case "APPROVED":
      return "Təsdiqləndi";
    case "REJECTED":
      return "Rədd edildi";
  }
}

// Bir rolun verilmiş departamentə aid sorğunu bu anda təsdiqləyə bilib-bilmədiyi
export function canActOnApprovalStage(
  role: PortalRole,
  stage: ApprovalStage,
  actorDepartment: string | undefined,
  requestDepartment: string | undefined
): boolean {
  if (stage === "APPROVED" || stage === "REJECTED") return false;
  if (role === "bas_admin" || role === "bas_direktor") {
    // Baş direktor/Baş admin yalnız departament mərhələsindən keçmiş sorğunu təsdiqləyir,
    // amma departament rəhbəri olmayan sahələrdə birbaşa da qərar verə bilər.
    return stage === "PENDING_DIRECTOR" || stage === "PENDING_DEPARTMENT";
  }
  if (role === "departament_rehberi") {
    return stage === "PENDING_DEPARTMENT" && !!actorDepartment && actorDepartment === requestDepartment;
  }
  return false;
}

// Təsdiqlənəndə növbəti mərhələyə keçid: departament rəhbəri təsdiqləyəndə birbaşa
// APPROVED yox, PENDING_DIRECTOR olur — son söz həmişə baş direktorundur.
export function nextApprovalStage(role: PortalRole, currentStage: ApprovalStage): ApprovalStage {
  if (role === "departament_rehberi" && currentStage === "PENDING_DEPARTMENT") {
    return "PENDING_DIRECTOR";
  }
  return "APPROVED";
}

export const ROUTE_ACCESS: Record<string, Record<PortalRole, AccessLevel>> = {
  "/emekdaslar": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "none", koordinator: "none", emekdas: "none" },
  "/": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "full", emekdas: "full" },
  "/tapsiriqlarim": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "edit", koordinator: "edit", emekdas: "view" },
  "/cekilisler": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "edit", emekdas: "view" },
  "/hesabatim": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "approve", koordinator: "view", emekdas: "edit" },
  "/teqvim": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "edit", emekdas: "view" },
  "/qeydler": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "edit", emekdas: "edit" },
  "/yayim-cedveli": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "view" },
  "/melumat-bazasi": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "edit", emekdas: "view" },
  "/protokollar": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "none" },
  "/rey-teklif": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "edit", emekdas: "edit" },
  "/kpi": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "approve", koordinator: "view", emekdas: "none" },
  "/menim-kpi": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "edit", koordinator: "edit", emekdas: "edit" },
  "/kpi-reytingi": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "full", emekdas: "view" },
  "/davamiyyet": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "approve", koordinator: "edit", emekdas: "view" },
  "/analitika": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "none" },
  "/crm": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "none" },
  "/inventar": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "view", koordinator: "edit", emekdas: "none" },
  "/senedler": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "view" },
  "/imza-senedleri": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "approve", koordinator: "view", emekdas: "view" },
  "/sorgular": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "none" },
  "/icaze-sorgusu": { bas_admin: "full", bas_direktor: "approve", departament_rehberi: "approve", koordinator: "edit", emekdas: "edit" },
  "/kassa-sorgulari": { bas_admin: "full", bas_direktor: "approve", departament_rehberi: "approve", koordinator: "edit", emekdas: "none" },
  "/mesajlar-bildirisler": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "full", emekdas: "full" },
  "/orqanoqramma": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "full", koordinator: "view", emekdas: "view" },
  "/struktur-audit": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "view", koordinator: "none", emekdas: "none" },
  "/parametrler": { bas_admin: "full", bas_direktor: "full", departament_rehberi: "none", koordinator: "none", emekdas: "none" },
};

export const ROLE_CAPABILITIES: Record<PortalRole, RoleCapabilities> = {
  bas_admin: { canViewAllTasks: true, canAssignTasks: true, canEditBroadcast: true, canApproveRequests: true, canSignDocuments: true, canManageInventory: true, canExportCsv: true, canDeleteRecords: true, canAuditStructure: true, canManageRbac: true },
  bas_direktor: { canViewAllTasks: true, canAssignTasks: true, canEditBroadcast: true, canApproveRequests: true, canSignDocuments: true, canManageInventory: true, canExportCsv: true, canDeleteRecords: true, canAuditStructure: true, canManageRbac: true },
  departament_rehberi: { canViewAllTasks: true, canAssignTasks: true, canEditBroadcast: true, canApproveRequests: true, canSignDocuments: true, canManageInventory: false, canExportCsv: true, canDeleteRecords: false, canAuditStructure: false, canManageRbac: false },
  koordinator: { canViewAllTasks: true, canAssignTasks: true, canEditBroadcast: false, canApproveRequests: false, canSignDocuments: false, canManageInventory: true, canExportCsv: true, canDeleteRecords: false, canAuditStructure: false, canManageRbac: false },
  emekdas: { canViewAllTasks: false, canAssignTasks: false, canEditBroadcast: false, canApproveRequests: false, canSignDocuments: false, canManageInventory: false, canExportCsv: false, canDeleteRecords: false, canAuditStructure: false, canManageRbac: false },
};

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const clean = pathname.split("?")[0].replace(/\/+$/, "");
  return clean || "/";
}

export function getRouteAccess(pathname: string, role: PortalRole): AccessLevel {
  if (role === "bas_admin") return "full";
  const normalized = normalizePathname(pathname);
  if (ROUTE_ACCESS[normalized]) return ROUTE_ACCESS[normalized][role];
  const matchedKey = Object.keys(ROUTE_ACCESS)
    .filter((r) => r !== "/" && normalized.startsWith(`${r}/`))
    .sort((a, b) => b.length - a.length)[0];
  return matchedKey ? ROUTE_ACCESS[matchedKey][role] : "none";
}

export function canAccessRoute(pathname: string, role: PortalRole): boolean {
  return getRouteAccess(pathname, role) !== "none";
}

export function getRoleLabel(role: PortalRole): string {
  switch (role) {
    case "bas_admin":
      return "Baş admin";
    case "bas_direktor":
      return "Baş direktor / İT rəhbər";
    case "departament_rehberi":
      return "Departament rəhbəri";
    case "koordinator":
      return "Koordinator";
    case "emekdas":
      return "Əməkdaş";
  }
}

export function getAccessBadgeText(level: AccessLevel): string {
  switch (level) {
    case "full":
      return "Tam nəzarət";
    case "approve":
      return "Təsdiq və nəzarət";
    case "edit":
      return "Redaktə / icra";
    case "view":
      return "Yalnız baxış";
    case "none":
      return "Giriş yoxdur";
  }
}
