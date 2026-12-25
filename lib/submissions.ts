export type SubmissionCategory = "icaze" | "sikayet" | "teklif" | "umumi";

export interface PortalSubmission {
  id: string;
  category: SubmissionCategory;
  title: string;
  message: string;
  dateFrom?: string;
  dateTo?: string;
  isAnonymous: boolean;
  createdAt: string;
  status: "pending" | "approved" | "rejected" | "closed";
  // Yalnız gizli Baş Admin / İT rəhbər auditində göstərilir:
  realAuthorId: string;
  realAuthorName: string;
  realAuthorEmail: string;
  reply?: string;
}

export const SUBMISSIONS_STORAGE_KEY = "btv_portal_submissions_v1";

export function getSubmissions(): PortalSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PortalSubmission[]) : [];
  } catch {
    return [];
  }
}

export function saveSubmissions(items: PortalSubmission[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(items));
}

export function createSubmission(input: {
  category: SubmissionCategory;
  title: string;
  message: string;
  dateFrom?: string;
  dateTo?: string;
  isAnonymous: boolean;
  author: { id: string; fullName: string; email: string };
}): PortalSubmission {
  const item: PortalSubmission = {
    id: String(Date.now()),
    category: input.category,
    title: input.title.trim(),
    message: input.message.trim(),
    dateFrom: input.dateFrom,
    dateTo: input.dateTo,
    isAnonymous: input.isAnonymous,
    createdAt: new Date().toLocaleString("az-AZ"),
    status: "pending",
    realAuthorId: input.author.id,
    realAuthorName: input.author.fullName,
    realAuthorEmail: input.author.email,
  };

  const next = [item, ...getSubmissions()];
  saveSubmissions(next);
  return item;
}
