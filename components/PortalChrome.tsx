"use client";

import React, { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { applyPortalTheme, getSavedTheme } from "@/lib/theme";
import type { StaffMember, PortalRole } from "./Sidebar";

export interface RoleContextValue {
  role: PortalRole;
  setRole: (role: PortalRole) => void;
  onChangeRole: (nextRole: PortalRole) => void;
  selectedStaffId: string;
  setSelectedStaffId: (id: string) => void;
  onChangeStaffId: (id: string) => void;
  selectedStaff: StaffMember;
  userName: string;
  isChair: boolean;
  sessionEmail: string | null;
  hasSession: boolean;
  authReady: boolean;
}

export const PortalRoleContext = createContext<RoleContextValue | null>(null);

export function usePortalRole(): RoleContextValue {
  const ctx = useContext(PortalRoleContext);
  if (!ctx) {
    return {
      role: "emekdas",
      setRole: () => {},
      onChangeRole: () => {},
      selectedStaffId: "user-1",
      setSelectedStaffId: () => {},
      onChangeStaffId: () => {},
      selectedStaff: {
        id: "user-1",
        name: "Mətin Abışov",
        role: "emekdas",
      } as StaffMember,
      userName: "Mətin Abışov",
      isChair: false,
      sessionEmail: null,
      hasSession: false,
      authReady: false,
    };
  }
  return ctx;
}

export function PortalChrome({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/qeydiyyat" || pathname?.startsWith("/qeydiyyat/");

  useEffect(() => {
    applyPortalTheme(getSavedTheme());
  }, [pathname]);

  if (isAuthPage) {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100%",
          overflowX: "clip",
          background: "var(--bg-page, #030b1a)",
          color: "var(--text-primary, #f1f5f9)",
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        minHeight: "100vh",
        width: "100%",
        overflowX: "clip",
      }}
    >
      <aside
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          flexShrink: 0,
        }}
      >
        {sidebar}
      </aside>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}
