"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePortalRole } from "@/components/PortalChrome";
import type { PortalRole } from "@/components/Sidebar";

const ROLE_ALLOWED_ROUTES: Record<PortalRole, string[] | "*"> = {
  bas_admin: "*",
  bas_direktor: "*",
  departament_rehberi: [
    "/",
    "/tapsiriqlar",
    "/cekilisler",
    "/hesabatim",
    "/teqvim",
    "/qeydler",
    "/yayim-cedveli",
    "/melumat-bazasi",
    "/protokollar",
    "/rey-ve-teklifler",
    "/kpi-gostericiler",
    "/menim-kpi",
    "/kpi-reytinqi",
    "/davamiyyet",
    "/analitika",
    "/crm",
    "/senedler",
    "/sorgular",
    "/icaze-sorgusu",
    "/mesajlar",
  ],
  koordinator: [
    "/",
    "/tapsiriqlar",
    "/cekilisler",
    "/hesabatim",
    "/teqvim",
    "/qeydler",
    "/yayim-cedveli",
    "/melumat-bazasi",
    "/menim-kpi",
    "/kpi-reytinqi",
    "/davamiyyet",
    "/sorgular",
    "/icaze-sorgusu",
    "/mesajlar",
  ],
  emekdas: [
    "/",
    "/tapsiriqlar",
    "/hesabatim",
    "/teqvim",
    "/menim-kpi",
    "/kpi-reytinqi",
    "/sorgular",
  ],
};

export interface RoleGuardProps {
  children: React.ReactNode;
  role?: PortalRole;
  requiredLevel?: "read" | "write" | "full";
}

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, authReady, hasSession } = usePortalRole();

  const isAuthPage =
    pathname === "/qeydiyyat" || pathname?.startsWith("/qeydiyyat/");

  const allowedList = ROLE_ALLOWED_ROUTES[role] ?? ROLE_ALLOWED_ROUTES.emekdas;
  const isAllowed =
    isAuthPage ||
    allowedList === "*" ||
    allowedList.some((route) =>
      route === "/" ? pathname === "/" : pathname?.startsWith(route)
    );

  useEffect(() => {
    if (!authReady || isAuthPage) return;

    if (!hasSession) {
      router.replace("/qeydiyyat");
      return;
    }

    if (!isAllowed) {
      router.replace("/");
    }
  }, [authReady, hasSession, isAllowed, isAuthPage, router]);

  if (!authReady) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-page, #ffffff)",
          color: "var(--text-secondary, #64748b)",
          fontSize: 13,
        }}
      >
        Yoxlanilir...
      </div>
    );
  }

  if (!isAuthPage && (!hasSession || !isAllowed)) {
    return null;
  }

  return <>{children}</>;
}

export function RoleGuard({ children, role }: RoleGuardProps) {
  const { role: currentRole, authReady, hasSession } = usePortalRole();
  const effectiveRole = hasSession ? currentRole : role || "emekdas";

  if (!authReady) {
    return null;
  }

  if (role === "bas_admin" && effectiveRole !== "bas_admin" && effectiveRole !== "bas_direktor") {
    return (
      <div style={{ padding: 24, color: "var(--text-secondary, #64748b)" }}>
        Bu bölm?y? giris icaz?niz yoxdur.
      </div>
    );
  }

  return <>{children}</>;
}
