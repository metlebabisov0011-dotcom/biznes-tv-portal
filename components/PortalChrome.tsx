"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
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
  department: string | null;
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
        position: "ÆmÉ™kdaÅŸ",
      },
      userName: "Mətin Abışov",
      isChair: false,
      sessionEmail: null,
      department: null,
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
  const isAuthPage =
    pathname === "/qeydiyyat" || pathname?.startsWith("/qeydiyyat/");

  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    applyPortalTheme(getSavedTheme());
  }, [pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const update = () => {
      const mobile = media.matches;
      setIsMobile(mobile);
      if (!mobile) {
        setMobileMenuOpen(false);
      }
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (isAuthPage) {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100%",
          overflowX: "clip",
          background: "var(--bg-page, #f5f7fb)",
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
        position: "relative",
      }}
    >
      {!isMobile && (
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
      )}

      {isMobile && mobileMenuOpen && (
        <>
          <div
            onClick={() => setMobileMenuOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(2, 6, 23, 0.72)",
              backdropFilter: "blur(2px)",
              zIndex: 40,
            }}
          />
          <aside
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              height: "100vh",
              overflowY: "auto",
              zIndex: 50,
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.55)",
            }}
          >
            {sidebar}
          </aside>
        </>
      )}

      <div
        style={{
          flex: 1,
          minWidth: 0,
          width: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {isMobile && (
          <div
            style={{
              position: "sticky",
              top: 0,
              zIndex: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              color: "#ffffff",
              backgroundColor: "#001a4d",
              borderBottom: "1px solid rgba(148, 197, 255, 0.16)",
              backdropFilter: "blur(8px)",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.4 }}>
              BİZNES TV PORTAL
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyu"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                borderRadius: 8,
                border: "1px solid rgba(148, 197, 255, 0.24)",
                backgroundColor: "rgba(15, 23, 42, 0.85)",
                color: "#f8fafc",
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
              <span>{mobileMenuOpen ? "Bağla" : "Menyu"}</span>
            </button>
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0, padding: isMobile ? 12 : 18 }}>
          {children}
        </div>
      </div>
    </div>
  );
}


