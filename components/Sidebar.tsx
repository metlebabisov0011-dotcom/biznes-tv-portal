"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Video,
  FileSpreadsheet,
  Calendar,
  StickyNote,
  Radio,
  Database,
  FileText,
  Lightbulb,
  TrendingUp,
  Award,
  Trophy,
  Clock,
  BarChart3,
  Users,
  Package,
  FolderOpen,
  FileSignature,
  HelpCircle,
  CalendarOff,
  Wallet,
  MessageSquare,
  Network,
  UserCog,
  ShieldCheck,
  Settings,
  ChevronDown,
  ChevronRight,
  X,
} from "lucide-react";
import type { PortalRole } from "@/lib/permissions";

export type { PortalRole };

export interface StaffMember {
  id: string;
  name: string;
  role: PortalRole;
  position: string;
}

export const STAFF_MEMBERS: StaffMember[] = [
  {
    id: "1",
    name: "Mətin Abışov",
    role: "bas_direktor",
    position: "Baş direktor / İT rəhbər",
  },
  {
    id: "2",
    name: "Nigar Ələsgərova",
    role: "layihe_rehberi",
    position: "Layihə rəhbəri",
  },
  {
    id: "3",
    name: "Xəyal Məmmədov",
    role: "koordinator",
    position: "Koordinator",
  },
  {
    id: "4",
    name: "Reyhan Quliyeva",
    role: "emekdas",
    position: "Müxbir",
  },
];

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "ƏSAS İDARƏETMƏ",
    items: [
      { label: "Ana Səhifə", href: "/", icon: LayoutDashboard },
      { label: "Tapşırıqlar", href: "/tapsiriqlar", icon: CheckSquare },
      { label: "Çəkilişlər", href: "/cekilisler", icon: Video },
      { label: "Hesabatım", href: "/hesabatim", icon: FileSpreadsheet },
      { label: "Təqvim", href: "/teqvim", icon: Calendar },
      { label: "Qeydlər", href: "/qeydler", icon: StickyNote },
    ],
  },
  {
    title: "EFİR VƏ KONTENT",
    items: [
      { label: "Yayım Cədvəli", href: "/yayim-cedveli", icon: Radio },
      { label: "Məlumat Bazası", href: "/melumat-bazasi", icon: Database },
      { label: "Protokollar", href: "/protokollar", icon: FileText },
      { label: "Rəy və Təkliflər", href: "/rey-ve-teklifler", icon: Lightbulb },
    ],
  },
  {
    title: "KPİ VƏ DAVAMİYYƏT",
    items: [
      { label: "KPI Göstəricilər", href: "/kpi-gostericiler", icon: TrendingUp },
      { label: "Mənim KPI", href: "/menim-kpi", icon: Award },
      { label: "KPI Reytinqi", href: "/kpi-reytinqi", icon: Trophy },
      { label: "Davamiyyət", href: "/davamiyyet", icon: Clock },
      { label: "Analitika & CSV", href: "/analitika", icon: BarChart3 },
    ],
  },
  {
    title: "SƏNƏD, CRM VƏ SORĞULAR",
    items: [
      { label: "CRM Tərəfdaşlar", href: "/crm", icon: Users },
      { label: "İnventar", href: "/inventar", icon: Package },
      { label: "Sənədlər", href: "/senedler", icon: FolderOpen },
      { label: "İmza Sənədləri", href: "/imza-senedleri", icon: FileSignature },
      { label: "Sorğular", href: "/sorgular", icon: HelpCircle },
      { label: "İcazə Sorğusu", href: "/icaze-sorgusu", icon: CalendarOff },
      { label: "Kassa Sorğuları", href: "/kassa-sorgulari", icon: Wallet },
      { label: "Mesajlar & Bildirişlər", href: "/mesajlar", icon: MessageSquare },
    ],
  },
  {
    title: "STRUKTUR VƏ SİSTEM",
    items: [
      { label: "Orqanoqramma", href: "/orqanoqramma", icon: Network },
      { label: "Əməkdaşlar", href: "/emekdaslar", icon: UserCog },
      { label: "Struktur Audit", href: "/struktur-audit", icon: ShieldCheck },
      { label: "Parametrlər & RBAC", href: "/parametrler", icon: Settings },
    ],
  },
];

const ROLE_ALLOWED_HREFS: Record<PortalRole, string[] | "*"> = {
  bas_admin: "*",
  bas_direktor: "*",
  layihe_rehberi: [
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

export interface SidebarProps {
  isMobile?: boolean;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  role: PortalRole;
  userName: string;
  onChangeRole?: (nextRole: PortalRole) => void;
  selectedStaffId?: string;
  onChangeStaffId?: (id: string) => void;
}

export default function Sidebar({
  isMobile = false,
  isOpenMobile = false,
  onCloseMobile,
  role,
  userName,
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filteredSections = useMemo(() => {
    const allowed = ROLE_ALLOWED_HREFS[role] ?? ROLE_ALLOWED_HREFS.emekdas;
    return NAV_SECTIONS.map((sec) => ({
      ...sec,
      items:
        allowed === "*"
          ? sec.items
          : sec.items.filter((item) => allowed.includes(item.href)),
    })).filter((sec) => sec.items.length > 0);
  }, [role]);

  if (pathname === "/qeydiyyat" || pathname?.startsWith("/qeydiyyat/")) {
    return null;
  }

  if (isMobile && !isOpenMobile) {
    return null;
  }

  const toggleSection = (title: string) => {
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside
      style={{
        width: 248,
        minWidth: 248,
        height: "100vh",
        overflowY: "auto",
        background: "var(--bg-surface, #040f23)",
        borderRight: "1px solid var(--border-subtle, rgba(56, 189, 248, 0.16))",
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 12px",
          borderRadius: 10,
          background: "var(--bg-elevated, #0a1934)",
          border: "1px solid var(--border-subtle, rgba(56, 189, 248, 0.16))",
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.4 }}>
            BİZNES TV
          </div>
          <div style={{ fontSize: 11, color: "var(--text-secondary, #94a3b8)" }}>
            {userName} · {role}
          </div>
        </div>
        {isMobile && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            style={{
              background: "transparent",
              border: "none",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filteredSections.map((section) => {
          const isClosed = !!collapsed[section.title];
          return (
            <div key={section.title}>
              <button
                type="button"
                onClick={() => toggleSection(section.title)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "transparent",
                  border: "none",
                  padding: "4px 8px",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.6,
                  color: "var(--text-secondary, #94a3b8)",
                  cursor: "pointer",
                }}
              >
                <span>{section.title}</span>
                {isClosed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
              </button>

              {!isClosed && (
                <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 4 }}>
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => isMobile && onCloseMobile?.()}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "8px 10px",
                          borderRadius: 8,
                          fontSize: 13,
                          textDecoration: "none",
                          color: active ? "#ffffff" : "var(--text-primary, #e2e8f0)",
                          background: active
                            ? "var(--accent, #2563eb)"
                            : "transparent",
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        <Icon size={15} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
