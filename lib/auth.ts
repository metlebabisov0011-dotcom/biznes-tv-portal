import { PortalRole } from "@/lib/permissions";
import { EMPLOYEES_STORAGE_KEY } from "@/lib/account-guard";

export type UserApprovalStatus = "pending" | "active" | "suspended" | "archived";

export interface ChildInfo {
  fullName: string;
  birthDate: string;
}

export interface PortalProfileDetails {
  birthDate: string;
  finCode: string;
  idSerialNumber: string;
  phone: string;
  address: string;
  educationLevel: string;
  universityOrSchool: string;
  specialty: string;
  maritalStatus: "subay" | "evli" | "diger";
  childrenCount: number;
  children: ChildInfo[];
  emergencyContact: string;
  notes: string;
}

export interface PortalUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  department: string;
  position: string;
  role: PortalRole;
  status: UserApprovalStatus;
  createdAt: string;
  profile: PortalProfileDetails;
}

export const USERS_STORAGE_KEY = "btv_portal_users_v1";
export const SESSION_STORAGE_KEY = "btv_portal_session_v1";

const SECRET_ADMIN_EMAIL = (process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
const SECRET_ADMIN_PASSWORD = process.env.NEXT_PUBLIC_SUPER_ADMIN_PASSWORD || "";

function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}

export function getUsers(): PortalUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PortalUser[]) : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: PortalUser[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function getCurrentSession(): { userId: string; email: string; fullName: string; role: PortalRole; department?: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function registerUser(payload: {
  fullName: string;
  email: string;
  password: string;
  department: string;
  position: string;
  profile: PortalProfileDetails;
}): { ok: boolean; error?: string; user?: PortalUser } {
  const email = payload.email.trim().toLowerCase();
  const fullName = payload.fullName.trim();
  const finCode = payload.profile.finCode.trim().toUpperCase();

  if (!fullName || !email || payload.password.length < 6) {
    return { ok: false, error: "Ad soyad, e-poçt və ən az 6 simvollu şifrə tələb olunur." };
  }

  if (finCode && finCode.length !== 7) {
    return { ok: false, error: "Şəxsiyyət vəsiqəsinin FİN kodu 7 simvol olmalıdır." };
  }

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: "Bu e-poçt ilə artıq qeydiyyat var." };
  }

  const newUser: PortalUser = {
    id: String(Date.now()),
    fullName,
    email,
    passwordHash: simpleHash(payload.password),
    department: payload.department.trim() || "Ümumi",
    position: payload.position.trim() || "Əməkdaş",
    role: "emekdas",
    status: "pending",
    createdAt: new Date().toISOString(),
    profile: {
      ...payload.profile,
      finCode,
    },
  };

  saveUsers([newUser, ...users]);
  syncToEmployeesDirectory(newUser);
  return { ok: true, user: newUser };
}

export function loginUser(emailInput: string, password: string): { ok: boolean; error?: string } {
  if (typeof window === "undefined") {
    return { ok: false, error: "Brauzer sessiyası tapılmadı." };
  }

  const email = emailInput.trim().toLowerCase();

  if (
    SECRET_ADMIN_EMAIL &&
    SECRET_ADMIN_PASSWORD &&
    email === SECRET_ADMIN_EMAIL &&
    password === SECRET_ADMIN_PASSWORD
  ) {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        userId: "super-admin-root",
        email: SECRET_ADMIN_EMAIL,
        fullName: "Mətin Abışov",
        role: "bas_admin" as PortalRole,
      })
    );
    return { ok: true };
  }

  const users = getUsers();
  const user = users.find((u) => u.email.toLowerCase() === email);

  if (!user || user.passwordHash !== simpleHash(password)) {
    return { ok: false, error: "E-poçt və ya şifrə yanlışdır." };
  }

  if (user.status === "pending") {
    return { ok: false, error: "Hesabınız hələ təsdiqlənməyib. İT rəhbər / Baş direktor təsdiqini gözləyin." };
  }
  if (user.status === "suspended") {
    return { ok: false, error: "Portal girişiniz müvəqqəti bağlanıb." };
  }
  if (user.status === "archived") {
    return { ok: false, error: "Hesabınız arxivləşdirilib." };
  }

  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      department: user.department,
    })
  );

  return { ok: true };
}

export function logoutUser(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

function syncToEmployeesDirectory(user: PortalUser): void {
  try {
    const raw = window.localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    const list = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
    if (list.some((item) => String(item.email || "").toLowerCase() === user.email.toLowerCase())) return;

    list.unshift({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      position: user.position,
      department: user.department,
      schedule: "-",
      activeTasks: 0,
      completedTasks: 0,
      status: "suspended",
      statusReason: "Yeni qeydiyyat — təsdiq gözləyir",
      complaints: [],
      profile: user.profile,
    });
    window.localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function setUserApprovalStatus(
  emailOrId: string,
  nextStatus: UserApprovalStatus,
  role?: PortalRole
): void {
  if (typeof window === "undefined") return;
  const key = emailOrId.trim().toLowerCase();

  const users = getUsers();
  const nextUsers = users.map((u) => {
    const match = u.id === emailOrId || u.email.toLowerCase() === key;
    if (!match) return u;
    return {
      ...u,
      status: nextStatus,
      role: role ?? u.role,
    };
  });
  saveUsers(nextUsers);

  try {
    const raw = window.localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return;
    const list = JSON.parse(raw) as Array<Record<string, unknown>>;
    const nextList = list.map((emp) => {
      const match =
        String(emp.id || "") === emailOrId ||
        String(emp.email || "").toLowerCase() === key;
      if (!match) return emp;

      const empStatus =
        nextStatus === "active"
          ? "active"
          : nextStatus === "archived"
            ? "archived"
            : "suspended";

      return {
        ...emp,
        role: role ?? emp.role,
        status: empStatus,
        statusReason:
          nextStatus === "active"
            ? undefined
            : nextStatus === "pending"
              ? "Yeni qeydiyyat — təsdiq gözləyir"
              : String(emp.statusReason || "Giriş bağlıdır"),
      };
    });
    window.localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(nextList));
  } catch {
    // ignore storage errors
  }
}
