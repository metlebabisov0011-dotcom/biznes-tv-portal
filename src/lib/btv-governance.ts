export type PortalRole = "bas_direktor" | "departament_rehberi" | "koordinator" | "emekdas";

export interface GovernanceState {
  role: PortalRole;
  auditLogs: Array<{ id: string; action: string; at: string }>;
}

export function getGovernanceState(): GovernanceState {
  return { role: "bas_direktor", auditLogs: [] };
}

export function pushNotification(payload: Record<string, unknown>): { ok: boolean; payload: Record<string, unknown> } {
  return { ok: true, payload };
}

export function recordAuditLog(action: string, meta?: Record<string, unknown>): { ok: boolean; action: string; meta?: Record<string, unknown> } {
  return { ok: true, action, meta };
}

export function assertRole(role: string | undefined): PortalRole {
  if (role === "bas_direktor" || role === "departament_rehberi" || role === "koordinator" || role === "emekdas") {
    return role;
  }
  return "emekdas";
}
