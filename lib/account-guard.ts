export type AccountStatus = "active" | "suspended" | "archived";

export const EMPLOYEES_STORAGE_KEY = "btv_director_employees_v1";
export const AUDIT_STORAGE_KEY = "btv_director_audit_v1";

export function checkAccountAccess(email?: string): {
  allowed: boolean;
  status: AccountStatus;
  reason?: string;
} {
  if (!email || typeof window === "undefined") {
    return { allowed: true, status: "active" };
  }
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return { allowed: true, status: "active" };
    const list = JSON.parse(raw) as Array<{
      email?: string;
      status?: AccountStatus;
      statusReason?: string;
    }>;
    const found = list.find(
      (item) => item.email?.toLowerCase() === email.toLowerCase()
    );
    if (!found || !found.status || found.status === "active") {
      return { allowed: true, status: "active" };
    }
    return {
      allowed: false,
      status: found.status,
      reason: found.statusReason || "Portal girişiniz rəhbərlik tərəfindən məhdudlaşdırılıb.",
    };
  } catch {
    return { allowed: true, status: "active" };
  }
}
