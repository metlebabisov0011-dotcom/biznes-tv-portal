"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Radio,
  CheckSquare,
  CalendarCheck,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Video,
  FileText,
  Settings,
  Clock,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import { usePortalRole } from "../components/PortalChrome";

interface RoleContextShape {
  role?: string;
  selectedStaff?: {
    name?: string;
    roleLabel?: string;
  } | null;
}

interface QuickModuleItem {
  title: string;
  href: string;
  meta: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
}

const QUICK_MODULES: QuickModuleItem[] = [
  { title: "Tapşırıqlar", href: "/tapsiriqlarim", meta: "Aktiv işlər", icon: CheckSquare },
  { title: "Yayım Cədvəli", href: "/yayim-cedveli", meta: "SRT / RTMP", icon: Radio },
  { title: "Çəkilişlər", href: "/cekilisler", meta: "Sahə planı", icon: Video },
  { title: "İcazə Sorğusu", href: "/icaze-sorgusu", meta: "Təsdiq axını", icon: CalendarCheck },
  { title: "Kassa Sorğuları", href: "/kassa-sorgulari", meta: "AZN nəzarət", icon: Wallet },
  { title: "Mənim KPI", href: "/menim-kpi", meta: "Şəxsi göstərici", icon: TrendingUp },
  { title: "Sənədlər", href: "/senedler", meta: "Arxiv & imza", icon: FileText },
  { title: "Məlumat Bazası", href: "/melumat-bazasi", meta: "Təlimatlar", icon: BookOpen },
  { title: "Struktur Audit", href: "/struktur-audit", meta: "Yoxlama", icon: ShieldCheck },
  { title: "Parametrlər", href: "/parametrler", meta: "RBAC", icon: Settings },
];

const KPI_CARDS = [
  { label: "Aktiv Tapşırıqlar", value: "12", delta: "+2 dünənə nisbətən", accent: "#0284c7" },
  { label: "Bugünkü Çəkilişlər", value: "3", delta: "1 sahədə, 2 studiyada", accent: "#059669" },
  { label: "Gözləyən Sorğular", value: "4", delta: "2 icazə · 2 kassa", accent: "#d97706" },
  { label: "Orta KPI", value: "91%", delta: "+3% aylıq dinamika", accent: "#2563eb" },
];

const AIR_QUEUE = [
  {
    code: "YAY-101",
    time: "12:00 - 13:00",
    title: "Biznes və İqtisadiyyat — Gündüz Buraxılışı",
    protocol: "SRT + RTMP Rezerv",
    status: "Canlı Efirdə",
  },
  {
    code: "YAY-102",
    time: "17:30 - 18:15",
    title: "Aqro Biznes və Regionlar — Xüsusi İcmal",
    protocol: "vMix / SRT",
    status: "Planlaşdırılıb",
  },
];

const APPROVAL_QUEUE = [
  {
    id: "İCZ-102",
    label: "Saatlıq icazə sorğusu",
    owner: "Əməliyyat Koordinatoru",
    href: "/icaze-sorgusu",
  },
  {
    id: "KSS-102",
    label: "Sahə çəkilişi nəqliyyat xərci (85 AZN)",
    owner: "Nigar Ələsgərova",
    href: "/kassa-sorgulari",
  },
  {
    id: "İMZ-014",
    label: "Tərəfdaş müqaviləsi — elektron imza",
    owner: "Sənəd dövriyyəsi",
    href: "/imza-senedleri",
  },
];

export default function HomeDashboardPage() {
  const roleContext = usePortalRole() as unknown as RoleContextShape;
  const [clockText, setClockText] = useState<string>("");

  const userName = roleContext.selectedStaff?.name ?? "Mətin Abışov";
  const userRole = roleContext.selectedStaff?.roleLabel ?? "İT rəhbər / Baş direktor";

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString("az-AZ", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const timeStr = now.toLocaleTimeString("az-AZ", {
        hour: "2-digit",
        minute: "2-digit",
      });
      setClockText(`${dateStr} · ${timeStr}`);
    };

    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", color: "#0f172a" }}>
      {/* Üst Komanda Paneli */}
      <section
        style={{
          padding: "20px 22px",
          borderRadius: "16px",
          background: "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)",
          border: "1px solid #cbd5e1",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
              fontSize: "11.5px",
              color: "#0369a1",
              fontWeight: 700,
            }}
          >
            <span>BTV-SRS v3.0 · OPERASİYA MƏRKƏZİ</span>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "999px",
                backgroundColor: "#fef2f2",
                border: "1px solid #fca5a5",
                color: "#b91c1c",
                fontSize: "10.5px",
              }}
            >
              SRT / RTMP REZERV AKTİV
            </span>
          </div>

          <h1 style={{ margin: "6px 0 2px", fontSize: "21px", fontWeight: 800, color: "#0f172a" }}>
            Xoş gəldin, {userName}
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: "12.5px",
              color: "#475569",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span>{userRole}</span>
            {clockText && (
              <>
                <span>·</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <Clock size={13} color="#0284c7" />
                  {clockText}
                </span>
              </>
            )}
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <Link
            href="/yayim-cedveli"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "9px 14px",
              borderRadius: "10px",
              textDecoration: "none",
              fontSize: "12.5px",
              fontWeight: 700,
              color: "#ffffff",
              backgroundColor: "#2563eb",
            }}
          >
            <Radio size={15} />
            <span>Efir Cədvəli</span>
          </Link>

          <Link
            href="/tapsiriqlarim"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "9px 14px",
              borderRadius: "10px",
              textDecoration: "none",
              fontSize: "12.5px",
              fontWeight: 600,
              color: "#0f172a",
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
            }}
          >
            <span>Tapşırıqlar</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      {/* 4 KPI Kartı */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
          gap: "12px",
        }}
      >
        {KPI_CARDS.map((card) => (
          <div
            key={card.label}
            style={{
              padding: "15px 17px",
              borderRadius: "13px",
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontSize: "11.5px", color: "#64748b", fontWeight: 600 }}>{card.label}</div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 800,
                color: card.accent,
                marginTop: "5px",
              }}
            >
              {card.value}
            </div>
            <div style={{ fontSize: "11.5px", color: "#475569", marginTop: "4px" }}>
              {card.delta}
            </div>
          </div>
        ))}
      </section>

      {/* Asimmetrik 2 Sütunlu İş Masası */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "14px",
        }}
      >
        {/* Sol: Efir və Gün Nəbzi */}
        <div
          style={{
            padding: "16px 18px",
            borderRadius: "14px",
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <strong style={{ fontSize: "14px", color: "#0f172a" }}>Efir və Gün Nəbzi</strong>
            <Link
              href="/yayim-cedveli"
              style={{ fontSize: "12px", color: "#2563eb", textDecoration: "none", fontWeight: 600 }}
            >
              Hamısına bax
            </Link>
          </div>

          {AIR_QUEUE.map((slot) => (
            <div
              key={slot.code}
              style={{
                padding: "12px 14px",
                borderRadius: "10px",
                backgroundColor: "#f8fafc",
                border:
                  slot.status === "Canlı Efirdə"
                    ? "1px solid #fca5a5"
                    : "1px solid #e2e8f0",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "11.5px",
                }}
              >
                <span style={{ color: "#0369a1", fontWeight: 700 }}>
                  {slot.code} · {slot.time}
                </span>
                <span
                  style={{
                    padding: "1px 8px",
                    borderRadius: "999px",
                    backgroundColor: slot.status === "Canlı Efirdə" ? "#fee2e2" : "#e0f2fe",
                    color: slot.status === "Canlı Efirdə" ? "#b91c1c" : "#0369a1",
                    fontWeight: 600,
                  }}
                >
                  {slot.status}
                </span>
              </div>
              <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#0f172a" }}>{slot.title}</div>
              <div style={{ fontSize: "11.5px", color: "#64748b" }}>{slot.protocol}</div>
            </div>
          ))}
        </div>

        {/* Sağ: Təsdiq Növbəsi */}
        <div
          style={{
            padding: "16px 18px",
            borderRadius: "14px",
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <strong style={{ fontSize: "14px", color: "#0f172a" }}>Təsdiq Növbəsi</strong>
            <Link
              href="/sorgular"
              style={{ fontSize: "12px", color: "#2563eb", textDecoration: "none", fontWeight: 600 }}
            >
              Sorğular
            </Link>
          </div>

          {APPROVAL_QUEUE.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              style={{
                padding: "11px 13px",
                borderRadius: "10px",
                textDecoration: "none",
                color: "#0f172a",
                backgroundColor: "#f8fafc",
                border: "1px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div>
                <div style={{ fontSize: "11px", color: "#b45309", fontWeight: 700 }}>
                  {item.id}
                </div>
                <div style={{ fontSize: "13px", fontWeight: 600, marginTop: "2px", color: "#0f172a" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: "11.5px", color: "#64748b" }}>{item.owner}</div>
              </div>
              <ArrowUpRight size={15} color="#64748b" />
            </Link>
          ))}
        </div>
      </section>

      {/* Sürətli Modul Xəritəsi */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
          gap: "10px",
        }}
      >
        {QUICK_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              style={{
                padding: "14px 15px",
                borderRadius: "12px",
                textDecoration: "none",
                color: "#0f172a",
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div>
                <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#0f172a" }}>{mod.title}</div>
                <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "2px" }}>
                  {mod.meta}
                </div>
              </div>
              <Icon size={17} color="#2563eb" />
            </Link>
          );
        })}
      </section>
    </div>
  );
}
