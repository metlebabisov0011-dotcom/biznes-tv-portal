"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Baby,
  Briefcase,
  Building2,
  Calendar,
  CreditCard,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChildInfo, loginUser, registerUser } from "@/lib/auth";
import { DEPARTMENTS } from "@/lib/permissions";
import "@/app/emekdaslar/emekdaslar.css";

export default function QeydiyyatPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">("register");

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState<string>(DEPARTMENTS[1]);
  const [position, setPosition] = useState("Əməkdaş");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [birthDate, setBirthDate] = useState("");
  const [finCode, setFinCode] = useState("");
  const [idSerialNumber, setIdSerialNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [educationLevel, setEducationLevel] = useState("Ali təhsil (Bakalavr)");
  const [universityOrSchool, setUniversityOrSchool] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [maritalStatus, setMaritalStatus] = useState<"subay" | "evli" | "diger">("subay");
  const [children, setChildren] = useState<ChildInfo[]>([]);
  const [emergencyContact, setEmergencyContact] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  function addChild() {
    setChildren((prev) => [...prev, { fullName: "", birthDate: "" }]);
  }

  function updateChild(idx: number, field: keyof ChildInfo, value: string) {
    setChildren((prev) => prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c)));
  }

  function removeChild(idx: number) {
    setChildren((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");

    if (mode === "register") {
      const cleanChildren = children.filter((c) => c.fullName.trim() || c.birthDate);
      const res = registerUser({
        fullName,
        email,
        password,
        department,
        position,
        profile: {
          birthDate,
          finCode,
          idSerialNumber,
          phone,
          address,
          educationLevel,
          universityOrSchool,
          specialty,
          maritalStatus,
          childrenCount: cleanChildren.length,
          children: cleanChildren,
          emergencyContact,
          notes,
        },
      });

      if (!res.ok) {
        setError(res.error || "Qeydiyyat alınmadı.");
        return;
      }

      setInfo(
        "Qeydiyyat və anket məlumatları qeydə alındı. İT rəhbər / Baş direktor təsdiqindən sonra giriş edə biləcəksiniz."
      );
      setPassword("");
      setMode("login");
      return;
    }

    const res = loginUser(email, password);
    if (!res.ok) {
      setError(res.error || "Giriş alınmadı.");
      return;
    }
    router.push("/");
  }

  return (
    <div className="emp-page" style={{ minHeight: "100vh", padding: "32px 20px" }}>
      <div
        className="emp-card"
        style={{
          width: "100%",
          maxWidth: 760,
          margin: "0 auto",
          padding: 28,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <h1 className="emp-title" style={{ fontSize: 22 }}>
              {mode === "register" ? "Əməkdaş Qeydiyyatı və Anketi" : "Portala Giriş"}
            </h1>
            <p className="emp-subtitle">Biznes TV · BTV-SRS v3.0 Daxili Portal</p>
          </div>
          <ThemeToggle />
        </div>

        <div className="emp-tabs" style={{ paddingBottom: 0 }}>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
              setInfo("");
            }}
            className={`emp-tab ${mode === "register" ? "active" : ""}`}
          >
            Qeydiyyat
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setInfo("");
            }}
            className={`emp-tab ${mode === "login" ? "active" : ""}`}
          >
            Giriş
          </button>
        </div>

        {error && (
          <div className="emp-toast" style={{ background: "var(--badge-danger-bg)", color: "var(--badge-danger-text)", marginBottom: 0 }}>
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="emp-toast" style={{ marginBottom: 0 }}>
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {mode === "register" && (
            <>
              <div className="emp-box" style={{ gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>1. Şəxsi və vəzifə məlumatları</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <User size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Ad, Soyad, Ata adı
                    </label>
                    <input className="emp-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <Calendar size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Doğum tarixi (Ad günü)
                    </label>
                    <input type="date" className="emp-input" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required />
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <Building2 size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Departament
                    </label>
                    <select className="emp-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <Briefcase size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Vəzifə
                    </label>
                    <input className="emp-input" value={position} onChange={(e) => setPosition(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="emp-box" style={{ gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>2. Şəxsiyyət vəsiqəsi və əlaqə</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <CreditCard size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> FİN kod (7 simvol)
                    </label>
                    <input
                      className="emp-input"
                      maxLength={7}
                      value={finCode}
                      onChange={(e) => setFinCode(e.target.value.toUpperCase())}
                      placeholder="Məs: 5A7BC9D"
                      required
                    />
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      Vəsiqə seriya / nömrəsi
                    </label>
                    <input className="emp-input" value={idSerialNumber} onChange={(e) => setIdSerialNumber(e.target.value)} placeholder="AZE / AA..." />
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <Phone size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Telefon nömrəsi
                    </label>
                    <input className="emp-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+994 50 ..." required />
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <MapPin size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Yaşayış ünvanı
                    </label>
                    <input className="emp-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Bakı / Sumqayıt..." />
                  </div>
                </div>
              </div>

              <div className="emp-box" style={{ gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>3. Təhsil məlumatları</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                      <GraduationCap size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Təhsil səviyyəsi
                    </label>
                    <select className="emp-select" value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
                      <option value="Orta təhsil">Orta təhsil</option>
                      <option value="Orta ixtisas">Orta ixtisas</option>
                      <option value="Ali təhsil (Bakalavr)">Ali təhsil (Bakalavr)</option>
                      <option value="Ali təhsil (Magistr)">Ali təhsil (Magistr)</option>
                      <option value="Tələbə">Tələbə</option>
                    </select>
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>Universitet / Məktəb</label>
                    <input className="emp-input" value={universityOrSchool} onChange={(e) => setUniversityOrSchool(e.target.value)} />
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>İxtisas</label>
                    <input className="emp-input" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="emp-box" style={{ gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    <Baby size={14} style={{ verticalAlign: "middle", marginRight: 6 }} /> Ailə və uşaqların ad günləri
                  </div>
                  <button type="button" onClick={addChild} className="emp-btn-outline">
                    <Plus size={14} /> Uşaq əlavə et
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>Ailə vəziyyəti</label>
                    <select
                      className="emp-select"
                      value={maritalStatus}
                      onChange={(e) => setMaritalStatus(e.target.value as "subay" | "evli" | "diger")}
                    >
                      <option value="subay">Subay</option>
                      <option value="evli">Evli</option>
                      <option value="diger">Digər</option>
                    </select>
                  </div>
                  <div>
                    <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>Təcili əlaqə (ad və tel.)</label>
                    <input className="emp-input" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} />
                  </div>
                </div>

                {children.map((child, idx) => (
                  <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 180px auto", gap: 8, alignItems: "center" }}>
                    <input
                      className="emp-input"
                      placeholder={`Uşaq ${idx + 1} — Ad, Soyad`}
                      value={child.fullName}
                      onChange={(e) => updateChild(idx, "fullName", e.target.value)}
                    />
                    <input
                      type="date"
                      className="emp-input"
                      value={child.birthDate}
                      onChange={(e) => updateChild(idx, "birthDate", e.target.value)}
                    />
                    <button type="button" onClick={() => removeChild(idx)} className="emp-btn-outline" style={{ padding: 8 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                <div>
                  <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>Əlavə qeydlər</label>
                  <textarea
                    className="emp-input"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Bacarıqlar, sertifikatlar və ya HR qeydi..."
                  />
                </div>
              </div>
            </>
          )}

          <div className="emp-box" style={{ gap: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              {mode === "register" ? "4. Portal hesab məlumatları" : "Hesab məlumatları"}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              <div>
                <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                  <Mail size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> E-poçt
                </label>
                <input type="email" className="emp-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="emp-subtitle" style={{ display: "block", marginBottom: 6 }}>
                  <Lock size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Şifrə
                </label>
                <input type="password" className="emp-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="emp-btn-primary"
            style={{ padding: "11px 16px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            <span>{mode === "register" ? "Qeydiyyatı tamamla" : "Daxil ol"}</span>
            <ArrowRight size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
