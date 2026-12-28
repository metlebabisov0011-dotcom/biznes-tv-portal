"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Send,
  Search,
  CheckCheck,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type MessageChannel = "Efir & Yayım" | "Layihələr" | "Ümumi Komanda" | "Şəxsi / Rəsmi";

interface PortalMessageItem {
  id: string;
  senderName: string;
  recipientName: string;
  channel: MessageChannel;
  sentAt: string;
  body: string;
  read: boolean;
}

const STORAGE_KEY = "btv_portal_messages_v1";

function nowTimeLabel() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.toISOString().slice(0, 10)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const INITIAL_MESSAGES: PortalMessageItem[] = [
  {
    id: "MSG-101",
    senderName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    recipientName: "Ümumi Komanda",
    channel: "Efir & Yayım",
    sentAt: nowTimeLabel(),
    body: "vMix və SRT/RTMP yayım axınları yoxlanılıb, efir xətti sabit vəziyyətdə saxlanılır.",
    read: true,
  },
  {
    id: "MSG-102",
    senderName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    recipientName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    channel: "Layihələr",
    sentAt: nowTimeLabel(),
    body: "Bugünkü çəkiliş və tərəfdaş materialları üzrə qeydlər güncəlləndi, təhvil saatı nəzarətdədir.",
    read: false,
  },
];

export default function MessagesPage() {
  const { selectedStaff } = usePortalRole();
  const [messages, setMessages] = useState<PortalMessageItem[]>(INITIAL_MESSAGES);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState<string>("ALL");

  const [recipientName, setRecipientName] = useState("Ümumi Komanda");
  const [channel, setChannel] = useState<MessageChannel>("Efir & Yayım");
  const [body, setBody] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PortalMessageItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // Storage oxunmasa ilkin siyahı qalır
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, hydrated]);

  const stats = useMemo(() => {
    return {
      total: messages.length,
      unread: messages.filter((m) => !m.read).length,
      read: messages.filter((m) => m.read).length,
    };
  }, [messages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (channelFilter !== "ALL" && m.channel !== channelFilter) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.recipientName.toLowerCase().includes(q) ||
        m.channel.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q)
      );
    });
  }, [messages, search, channelFilter]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    const nextId = `MSG-${Date.now().toString().slice(-4)}`;
    setMessages((prev) => [
      {
        id: nextId,
        senderName: selectedStaff?.name || "Mətin Abışov",
        recipientName: recipientName || "Ümumi Komanda",
        channel,
        sentAt: nowTimeLabel(),
        body: body.trim(),
        read: true,
      },
      ...prev,
    ]);

    setBody("");
  };

  const handleMarkRead = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: true } : m))
    );
  };

  const handleMarkAllRead = () => {
    setMessages((prev) => prev.map((m) => ({ ...m, read: true })));
  };

  const handleDelete = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetDemo = () => {
    setMessages(INITIAL_MESSAGES);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MESSAGES));
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", minWidth: 0 }}>
      <div
        style={{
          padding: "16px 20px",
          borderRadius: "14px",
          backgroundColor: "rgba(10, 25, 52, 0.85)",
          border: "1px solid rgba(148, 197, 255, 0.16)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              backgroundColor: "rgba(56, 189, 248, 0.14)",
              border: "1px solid rgba(56, 189, 248, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <MessageSquare size={19} color="#38bdf8" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Mesajlar & Bildirişlər
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Daxili komanda yazışmaları, kanal bildirişləri və operativ qeydlər
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {stats.unread > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 11px",
                borderRadius: "8px",
                border: "1px solid rgba(16, 185, 129, 0.35)",
                backgroundColor: "rgba(16, 185, 129, 0.14)",
                color: "#6ee7b7",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              <CheckCheck size={13} />
              <span>Hamısını oxundu et</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleResetDemo}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 11px",
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.22)",
              backgroundColor: "rgba(15, 23, 42, 0.8)",
              color: "#cbd5e1",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            <RotateCcw size={13} />
            <span>İlkin siyahı</span>
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
          gap: "12px",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Mesaj</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#38bdf8", marginTop: "4px" }}>
            {stats.total}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Oxunmamış</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#fcd34d", marginTop: "4px" }}>
            {stats.unread}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Oxunmuş</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#6ee7b7", marginTop: "4px" }}>
            {stats.read}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSend}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "10px",
          }}
        >
          <select
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
              minWidth: 0,
            }}
          >
            <option value="Ümumi Komanda">Ümumi Komanda</option>
            {STAFF_MEMBERS.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as MessageChannel)}
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
              minWidth: 0,
            }}
          >
            <option value="Efir & Yayım">Efir & Yayım</option>
            <option value="Layihələr">Layihələr</option>
            <option value="Ümumi Komanda">Ümumi Komanda</option>
            <option value="Şəxsi / Rəsmi">Şəxsi / Rəsmi</option>
          </select>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Mesaj mətni yazın *"
            required
            style={{
              flex: "1 1 260px",
              minWidth: 0,
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          />

          <button
            type="submit"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              padding: "8px 14px",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Send size={15} />
            <span>Göndər</span>
          </button>
        </div>
      </form>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flex: "1 1 240px",
            minWidth: 0,
            backgroundColor: "#061124",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            borderRadius: "9px",
            padding: "7px 11px",
          }}
        >
          <Search size={15} color="#94a3b8" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Göndərən, qəbul edən, kanal və ya mesaj mətni üzrə axtar..."
            style={{
              width: "100%",
              minWidth: 0,
              background: "transparent",
              border: "none",
              color: "#ffffff",
              fontSize: "12.5px",
              outline: "none",
            }}
          />
        </div>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün kanallar</option>
          <option value="Efir & Yayım">Efir & Yayım</option>
          <option value="Layihələr">Layihələr</option>
          <option value="Ümumi Komanda">Ümumi Komanda</option>
          <option value="Şəxsi / Rəsmi">Şəxsi / Rəsmi</option>
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.length === 0 ? (
          <div
            style={{
              padding: "24px",
              borderRadius: "12px",
              textAlign: "center",
              color: "#94a3b8",
              fontSize: "13px",
              backgroundColor: "rgba(10, 25, 52, 0.65)",
              border: "1px solid rgba(148, 197, 255, 0.14)",
            }}
          >
            Filtrə uyğun mesaj tapılmadı.
          </div>
        ) : (
          filtered.map((msg) => (
            <div
              key={msg.id}
              style={{
                padding: "16px 18px",
                borderRadius: "12px",
                backgroundColor: "rgba(10, 25, 52, 0.88)",
                border: !msg.read
                  ? "1px solid rgba(245, 158, 11, 0.45)"
                  : "1px solid rgba(148, 197, 255, 0.16)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: 0, flex: "1 1 320px" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "11.5px",
                      fontWeight: 700,
                      color: "#38bdf8",
                      backgroundColor: "rgba(56, 189, 248, 0.12)",
                      padding: "2px 8px",
                      borderRadius: "6px",
                    }}
                  >
                    {msg.id} · {msg.channel}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      padding: "2px 9px",
                      borderRadius: "999px",
                      backgroundColor: msg.read
                        ? "rgba(16, 185, 129, 0.16)"
                        : "rgba(245, 158, 11, 0.16)",
                      color: msg.read ? "#6ee7b7" : "#fcd34d",
                      border: msg.read
                        ? "1px solid rgba(16, 185, 129, 0.35)"
                        : "1px solid rgba(245, 158, 11, 0.35)",
                    }}
                  >
                    {msg.read ? "Oxunub" : "Oxunmayıb"}
                  </span>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {msg.sentAt}
                  </span>
                </div>

                <div style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>
                  Kimdən: <strong style={{ color: "#e2e8f0" }}>{msg.senderName}</strong> → Kimə:{" "}
                  <strong style={{ color: "#7dd3fc" }}>{msg.recipientName}</strong>
                </div>

                <div style={{ fontSize: "14.5px", color: "#f8fafc", marginTop: "3px", wordBreak: "break-word" }}>
                  {msg.body}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {!msg.read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(msg.id)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(16, 185, 129, 0.35)",
                      backgroundColor: "rgba(16, 185, 129, 0.14)",
                      color: "#6ee7b7",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <CheckCheck size={14} />
                    <span>Oxundu</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(msg.id)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "6px 10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                    backgroundColor: "rgba(239, 68, 68, 0.14)",
                    color: "#fca5a5",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={13} />
                  <span>Sil</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
