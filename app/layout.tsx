"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar, { STAFF_MEMBERS, PortalRole } from "../components/Sidebar";
import {
  PortalChrome,
  PortalRoleContext,
  type RoleContextValue,
} from "../components/PortalChrome";
import { RouteGuard } from "@/components/RoleGuard";
import { getCurrentSession, SESSION_STORAGE_KEY } from "../lib/auth";
import { applyPortalTheme, getSavedTheme } from "../lib/theme";
import "./globals.css";

function normalizeRole(raw: unknown): PortalRole {
  if (
    raw === "bas_admin" ||
    raw === "bas_direktor" ||
    raw === "departament_rehberi" ||
    raw === "koordinator" ||
    raw === "emekdas"
  ) {
    return raw;
  }
  return "emekdas";
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthPage =
    pathname === "/qeydiyyat" || pathname?.startsWith("/qeydiyyat/");

  const [role, setRoleState] = useState<PortalRole>("emekdas");
  const [selectedStaffId, setSelectedStaffId] = useState<string>(
    STAFF_MEMBERS[0].id
  );
  const [sessionName, setSessionName] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [sessionDepartment, setSessionDepartment] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);

  const syncFromSession = useCallback(() => {
    const session = getCurrentSession();
    if (!session) {
      setHasSession(false);
      setSessionName(null);
      setSessionEmail(null);
      setSessionDepartment(null);
      setRoleState("emekdas");
      setAuthReady(true);
      return;
    }

    const nextRole = normalizeRole(session.role);
    setHasSession(true);
    setRoleState(nextRole);
    setSessionName(session.fullName || null);
    setSessionEmail(session.email || null);
    setSessionDepartment(session.department || null);

    const emailPrefix = session.email?.split("@")[0]?.toLowerCase();
    const matched = STAFF_MEMBERS.find(
      (s) =>
        (emailPrefix && s.name.toLowerCase().includes(emailPrefix)) ||
        (session.fullName &&
          s.name.toLowerCase() === session.fullName.trim().toLowerCase())
    );
    if (matched) {
      setSelectedStaffId(matched.id);
    }
    setAuthReady(true);
  }, []);

  useEffect(() => {
    const saved = getSavedTheme();
    applyPortalTheme(saved || "light");
    syncFromSession();
    setIsOpenMobile(false);
  }, [pathname, syncFromSession]);

  useEffect(() => {
    function handleStorage(e: StorageEvent) {
      if (e.key === SESSION_STORAGE_KEY || e.key === null) {
        syncFromSession();
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [syncFromSession]);

  const setRole = useCallback((nextRole: PortalRole) => {
    setRoleState(normalizeRole(nextRole));
  }, []);

  const selectedStaff = useMemo(() => {
    const base =
      STAFF_MEMBERS.find((s) => s.id === selectedStaffId) || STAFF_MEMBERS[0];
    if (!sessionName) return base;
    return {
      ...base,
      name: sessionName,
    };
  }, [selectedStaffId, sessionName]);

  const value: RoleContextValue = {
    role,
    setRole,
    onChangeRole: setRole,
    selectedStaffId,
    setSelectedStaffId,
    onChangeStaffId: setSelectedStaffId,
    selectedStaff,
    userName: sessionName || selectedStaff.name,
    isChair: role === "bas_direktor" || role === "bas_admin",
    sessionEmail,
    department: sessionDepartment,
    hasSession,
    authReady,
  };

  const sidebarNode =
    !isAuthPage && authReady && hasSession ? (
      <Sidebar
        isMobile={false}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
        role={role}
        userName={value.userName}
        onChangeRole={setRole}
        selectedStaffId={selectedStaffId}
        onChangeStaffId={setSelectedStaffId}
      />
    ) : null;

  return (
    <html lang="az" data-theme="light" suppressHydrationWarning>
      <body
        style={{
          margin: 0,
          backgroundColor: "var(--bg-page)",
          color: "var(--text-primary)",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <PortalRoleContext.Provider value={value}>
          <PortalChrome sidebar={sidebarNode}>
            <div
              style={{
                padding: isAuthPage ? "20px" : "20px",
                minHeight: isAuthPage ? "100vh" : undefined,
                position: "relative",
                zIndex: 1,
              }}
            >
              <RouteGuard>{children}</RouteGuard>
            </div>
          </PortalChrome>
        </PortalRoleContext.Provider>
      </body>
    </html>
  );
}
