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
    raw === "layihe_rehberi" ||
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
  const [hasSession, setHasSession] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);

  const syncFromSession = useCallback(() => {
    const session = getCurrentSession();
    if (!session) {
      setHasSession(false);
      setSessionName(null);
      setSessionEmail(null);
      setRoleState("emekdas");
      setAuthReady(true);
      return;
    }

    const nextRole = normalizeRole(session.role);
    setHasSession(true);
    setRoleState(nextRole);
    setSessionName(session.fullName || null);
    setSessionEmail(session.email || null);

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
    applyPortalTheme(getSavedTheme());
    syncFromSession();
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
    hasSession,
    authReady,
  };

  const sidebarNode =
    authReady && hasSession ? (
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
    <html lang="az" data-theme="dark" suppressHydrationWarning>
      <body
        style={{
          margin: 0,
          backgroundColor: "var(--bg-page, #030b1a)",
          color: "var(--text-primary, #f8fafc)",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <PortalRoleContext.Provider value={value}>
          {isAuthPage ? (
            <PortalChrome sidebar={null}>
              <div style={{ padding: "20px", minHeight: "100vh" }}>
                <RouteGuard>{children}</RouteGuard>
              </div>
            </PortalChrome>
          ) : (
            <PortalChrome sidebar={sidebarNode}>
              <div style={{ padding: "20px", position: "relative", zIndex: 1 }}>
                <RouteGuard>{children}</RouteGuard>
              </div>
            </PortalChrome>
          )}
        </PortalRoleContext.Provider>
      </body>
    </html>
  );
}
