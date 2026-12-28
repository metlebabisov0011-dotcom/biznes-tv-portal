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
  { title: "TapÅŸÄ±rÄ±qlar", href: "/tapsiriqlarim", meta: "Aktiv iÅŸlÉ™r", icon: CheckSquare },
  { title: "YayÄ±m CÉ™dvÉ™li", href: "/yayim-cedveli", meta: "SRT / RTMP", icon: Radio },
  { title: "Ã‡É™kiliÅŸlÉ™r", href: "/cekilisler", meta: "SahÉ™ planÄ±", icon: Video },
  { title: "Ä°cazÉ™ SorÄŸusu", href: "/icaze-sorgusu", meta: "TÉ™sdiq axÄ±nÄ±", icon: CalendarCheck },
  { title: "Kassa SorÄŸularÄ±", href: "/kassa-sorgulari", meta: "AZN nÉ™zarÉ™t", icon: Wallet },
  { title: "MÉ™nim KPI", href: "/menim-kpi", meta: "ÅžÉ™xsi gÃ¶stÉ™rici", icon: TrendingUp },
  { title: "SÉ™nÉ™dlÉ™r", href: "/senedler", meta: "Arxiv & imza", icon: FileText },
  { title: "MÉ™lumat BazasÄ±", href: "/melumat-bazasi", meta: "TÉ™limatlar", icon: BookOpen },
  { title: "Struktur Audit", href: "/struktur-audit", meta: "Yoxlama", icon: ShieldCheck },
  { title: "ParametrlÉ™r", href: "/parametrler", meta: "RBAC", icon: Settings },
];

const KPI_CARDS = [
  { label: "Aktiv TapÅŸÄ±rÄ±qlar", value: "12", delta: "+2 dÃ¼nÉ™nÉ™ nisbÉ™tÉ™n", accent: "#38bdf8" },
  { label: "BugÃ¼nkÃ¼ Ã‡É™kiliÅŸlÉ™r", value: "3", delta: "1 sahÉ™dÉ™, 2 studiyada", accent: "#6ee7b7" },
  { label: "GÃ¶zlÉ™yÉ™n SorÄŸular", value: "4", delta: "2 icazÉ™ Â· 2 kassa", accent: "#fcd34d" },
  { label: "Orta KPI", value: "91%", delta: "+3% aylÄ±q dinamika", accent: "#93c5fd" },
];

const AIR_QUEUE = [
  {
    code: "YAY-101",
    time: "12:00 - 13:00",
    title: "Biznes vÉ™ Ä°qtisadiyyat â€” GÃ¼ndÃ¼z BuraxÄ±lÄ±ÅŸÄ±",
    protocol: "SRT + RTMP Rezerv",
    status: "CanlÄ± EfirdÉ™",
  },
  {
    code: "YAY-102",
    time: "17:30 - 18:15",
    title: "Aqro Biznes vÉ™ Regionlar â€” XÃ¼susi Ä°cmal",
    protocol: "vMix / SRT",
    status: "PlanlaÅŸdÄ±rÄ±lÄ±b",
  },
];

const APPROVAL_QUEUE = [
  {
    id: "ICZ-102",
    label: "SaatlÄ±q icazÉ™ sorÄŸusu",
    owner: "ÆmÉ™liyyat Koordinatoru",
    href: "/icaze-sorgusu",
  },
  {
    id: "KSS-102",
    label: "SahÉ™ Ã§É™kiliÅŸi nÉ™qliyyat xÉ™rci (85 AZN)",
    owner: "Nigar ÆlÉ™sgÉ™rova",
    href: "/kassa-sorgulari",
  },
  {
    id: "Ä°MZ-014",
    label: "TÉ™rÉ™fdaÅŸ mÃ¼qavilÉ™si â€” elektron imza",
    owner: "SÉ™nÉ™d dÃ¶vriyyÉ™si",
    href: "/imza-senedleri",
  },
];

export default function HomeDashboardPage() {
  const roleContext = usePortalRole() as unknown as RoleContextShape;
  const [clockText, setClockText] = useState<string>("");

  const userName = roleContext.selectedStaff?.name ?? "MÉ™tin AbÄ±ÅŸov";
  const userRole = roleContext.selectedStaff?.roleLabel ?? "Ä°T rÉ™hbÉ™r / BaÅŸ direktor";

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
      setClockText(`${dateStr} Â· ${timeStr}`);
    };

    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Ãœst Komanda Paneli */}
      <section
        style={{
          padding: "20px 22px",
          borderRadius: "16px",
          background:
            "linear-gradient(135deg, rgba(10, 25, 52, 0.96) 0%, rgba(15, 42, 86, 0.72) 100%)",
          border: "1px solid rgba(56, 189, 248, 0.25)",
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
              color: "#7dd3fc",
              fontWeight: 700,
            }}
          >
            <span>BTV-SRS v3.0 Â· OPERASÄ°YA MÆRKÆZÄ°</span>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "999px",
                backgroundColor: "rgba(239, 68, 68, 0.16)",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                color: "#fca5a5",
                fontSize: "10.5px",
              }}
            >
              SRT / RTMP REZERV AKTÄ°V
            </span>
          </div>

          <h1 style={{ margin: "6px 0 2px", fontSize: "21px", fontWeight: 800 }}>
            XoÅŸ gÉ™ldin, {userName}
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: "12.5px",
              color: "#94a3b8",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span>{userRole}</span>
            {clockText && (
              <>
                <span>Â·</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <Clock size={13} color="#38bdf8" />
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
            <span>Efir CÉ™dvÉ™li</span>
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
              color: "#e2e8f0",
              backgroundColor: "rgba(4, 15, 35, 0.85)",
              border: "1px solid rgba(148, 197, 255, 0.24)",
            }}
          >
            <span>TapÅŸÄ±rÄ±qlar</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      {/* 4 KPI KartÄ± */}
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
              backgroundColor: "rgba(10, 25, 52, 0.84)",
              border: "1px solid rgba(148, 197, 255, 0.16)",
            }}
          >
            <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>{card.label}</div>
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
            <div style={{ fontSize: "11.5px", color: "#cbd5e1", marginTop: "4px" }}>
              {card.delta}
            </div>
          </div>
        ))}
      </section>

      {/* Asimmetrik 2 SÃ¼tunlu Ä°ÅŸ MasasÄ± */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "14px",
        }}
      >
        {/* Sol: Efir vÉ™ GÃ¼n NÉ™bzi */}
        <div
          style={{
            padding: "16px 18px",
            borderRadius: "14px",
            backgroundColor: "rgba(10, 25, 52, 0.86)",
            border: "1px solid rgba(148, 197, 255, 0.16)",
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
            <strong style={{ fontSize: "14px" }}>Efir vÉ™ GÃ¼n NÉ™bzi</strong>
            <Link
              href="/yayim-cedveli"
              style={{ fontSize: "12px", color: "#38bdf8", textDecoration: "none" }}
            >
              HamÄ±sÄ±na bax
            </Link>
          </div>

          {AIR_QUEUE.map((slot) => (
            <div
              key={slot.code}
              style={{
                padding: "12px 14px",
                borderRadius: "10px",
                backgroundColor: "var(--bg-card, #ffffff)",
                border:
                  slot.status === "CanlÄ± EfirdÉ™"
                    ? "1px solid rgba(239, 68, 68, 0.45)"
                    : "1px solid rgba(148, 197, 255, 0.14)",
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
                <span style={{ color: "#38bdf8", fontWeight: 700 }}>
                  {slot.code} Â· {slot.time}
                </span>
                <span
                  style={{
                    padding: "1px 8px",
                    borderRadius: "999px",
                    backgroundColor:
                      slot.status === "CanlÄ± EfirdÉ™"
                        ? "rgba(239, 68, 68, 0.18)"
                        : "rgba(56, 189, 248, 0.14)",
                    color: slot.status === "CanlÄ± EfirdÉ™" ? "#fca5a5" : "#7dd3fc",
                    fontWeight: 600,
                  }}
                >
                  {slot.status}
                </span>
              </div>
              <div style={{ fontSize: "13.5px", fontWeight: 700 }}>{slot.title}</div>
              <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>{slot.protocol}</div>
            </div>
          ))}
        </div>

        {/* SaÄŸ: TÉ™sdiq NÃ¶vbÉ™si */}
        <div
          style={{
            padding: "16px 18px",
            borderRadius: "14px",
            backgroundColor: "rgba(10, 25, 52, 0.86)",
            border: "1px solid rgba(148, 197, 255, 0.16)",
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
            <strong style={{ fontSize: "14px" }}>TÉ™sdiq NÃ¶vbÉ™si</strong>
            <Link
              href="/sorgular"
              style={{ fontSize: "12px", color: "#38bdf8", textDecoration: "none" }}
            >
              SorÄŸular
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
                color: "var(--text-primary, #0f172a)",
                backgroundColor: "var(--bg-card, #ffffff)",
                border: "1px solid rgba(148, 197, 255, 0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div>
                <div style={{ fontSize: "11px", color: "#fcd34d", fontWeight: 700 }}>
                  {item.id}
                </div>
                <div style={{ fontSize: "13px", fontWeight: 600, marginTop: "2px" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>{item.owner}</div>
              </div>
              <ArrowUpRight size={15} color="#94a3b8" />
            </Link>
          ))}
        </div>
      </section>

      {/* SÃ¼rÉ™tli Modul XÉ™ritÉ™si */}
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
                color: "var(--text-primary, #0f172a)",
                backgroundColor: "rgba(10, 25, 52, 0.78)",
                border: "1px solid rgba(148, 197, 255, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div>
                <div style={{ fontSize: "13.5px", fontWeight: 700 }}>{mod.title}</div>
                <div style={{ fontSize: "11.5px", color: "#94a3b8", marginTop: "2px" }}>
                  {mod.meta}
                </div>
              </div>
              <Icon size={17} color="#38bdf8" />
            </Link>
          );
        })}
      </section>
    </div>
  );
}


