"use client";

import React, { useEffect, useState } from "react";
import { EyeOff, Send, Shield } from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { getCurrentSession } from "@/lib/auth";
import {
  createSubmission,
  getSubmissions,
  PortalSubmission,
  SubmissionCategory,
} from "@/lib/submissions";
import "@/app/emekdaslar/emekdaslar.css";

const CATEGORY_LABELS: Record<SubmissionCategory, string> = {
  icaze: "İcazə sorğusu",
  sikayet: "Şikayət",
  teklif: "Təklif",
  umumi: "Ümumi sorğu",
};

export default function SorgularPage() {
  const { role, userName, sessionEmail } = usePortalRole();
  const [items, setItems] = useState<PortalSubmission[]>([]);
  const [category, setCategory] = useState<SubmissionCategory>("icaze");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [notice, setNotice] = useState("");

  const isSecretAdmin = role === "bas_admin";
  const isManager = role === "bas_direktor" || role === "bas_admin";

  useEffect(() => {
    setItems(getSubmissions());
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const session = getCurrentSession();
    const author = {
      id: session?.userId || "guest",
      fullName: session?.fullName || userName || "Əməkdaş",
      email: session?.email || sessionEmail || "unknown@biznestv.az",
    };

    createSubmission({
      category,
      title,
      message,
      dateFrom: category === "icaze" ? dateFrom : undefined,
      dateTo: category === "icaze" ? dateTo : undefined,
      isAnonymous,
      author,
    });

    setItems(getSubmissions());
    setTitle("");
    setMessage("");
    setDateFrom("");
    setDateTo("");
    setIsAnonymous(false);
    setNotice(
      isAnonymous
        ? "Sorğunuz anonim olaraq göndərildi (audit qeydi Baş Admin üçün saxlanıldı)."
        : "Sorğunuz qeydə alındı."
    );
  }

  const visibleItems = isManager
    ? items
    : items.filter((it) => it.realAuthorEmail === sessionEmail);

  return (
    <div className="emp-page">
      <div className="emp-header">
        <h1 className="emp-title">Sorğular</h1>
        <p className="emp-subtitle">
          İcazə, şikayət, təklif və ümumi müraciətlər
        </p>
      </div>

      <div className="emp-body" style={{ display: "grid", gap: 18 }}>
        {notice && (
          <div className="emp-toast">
            <span>{notice}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="emp-card"
          style={{ padding: 20, display: "grid", gap: 12 }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12 }}>
            <div>
              <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                Növ
              </label>
              <select
                className="emp-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as SubmissionCategory)}
              >
                <option value="icaze">İcazə sorğusu</option>
                <option value="sikayet">Şikayət</option>
                <option value="teklif">Təklif</option>
                <option value="umumi">Ümumi</option>
              </select>
            </div>
            <div>
              <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                Başlıq
              </label>
              <input
                className="emp-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Qısa mövzu..."
                required
              />
            </div>
          </div>

          {category === "icaze" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                  Başlanğıc tarix
                </label>
                <input
                  type="date"
                  className="emp-input"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div>
                <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                  Bitmə tarix
                </label>
                <input
                  type="date"
                  className="emp-input"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
              Mətn
            </label>
            <textarea
              className="emp-input"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Sorğunun təfərrüatı..."
              required
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              <EyeOff size={14} /> Anonim göndər
            </label>

            <button
              type="submit"
              className="emp-btn-primary"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Send size={14} /> Göndər
            </button>
          </div>
        </form>

        <div className="emp-card" style={{ padding: 16, display: "grid", gap: 10 }}>
          {visibleItems.length === 0 ? (
            <div className="emp-subtitle">Hələ sorğu yoxdur.</div>
          ) : (
            visibleItems.map((it) => (
              <div key={it.id} className="emp-box" style={{ gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <strong>
                    [{CATEGORY_LABELS[it.category]}] {it.title}
                  </strong>
                  <span className="emp-subtitle">{it.createdAt}</span>
                </div>
                <div style={{ fontSize: 13 }}>{it.message}</div>
                <div className="emp-subtitle">
                  Göndərən: {it.isAnonymous ? "Anonim" : it.realAuthorName}
                </div>
                {it.isAnonymous && isSecretAdmin && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 12,
                      color: "var(--warn-text, #fcd34d)",
                    }}
                  >
                    <Shield size={13} /> Gizli Baş Admin qeydi: {it.realAuthorName} (
                    {it.realAuthorEmail})
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
