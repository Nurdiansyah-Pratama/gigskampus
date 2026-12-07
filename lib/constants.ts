export const GIG_STATUSES = ["DRAFT", "PUBLISHED", "INACTIVE", "ARCHIVED"] as const;
export type GigStatus = (typeof GIG_STATUSES)[number];

export const GIG_STATUS_META: Record<
  GigStatus,
  { label: string; className: string }
> = {
  PUBLISHED: { label: "Published", className: "bg-emerald-50 text-emerald-700" },
  DRAFT: { label: "Draft", className: "bg-amber-50 text-amber-700" },
  INACTIVE: { label: "Inactive", className: "bg-slate-200 text-slate-700" },
  ARCHIVED: { label: "Archived", className: "bg-slate-100 text-slate-500" }
};

export const ORDER_STATUSES = [
  "WAITING_CONFIRMATION",
  "ACCEPTED",
  "IN_PROGRESS",
  "WAITING_RESULT",
  "REVISION_REQUESTED",
  "COMPLETED",
  "REJECTED",
  "CANCELLED"
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "WAITING_CONFIRMATION",
  "ACCEPTED",
  "IN_PROGRESS",
  "WAITING_RESULT",
  "REVISION_REQUESTED"
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  WAITING_CONFIRMATION: {
    label: "Menunggu Konfirmasi",
    className: "bg-amber-50 text-amber-700"
  },
  ACCEPTED: {
    label: "Diterima",
    className: "bg-blue-50 text-[#245bd6]"
  },
  IN_PROGRESS: {
    label: "Sedang Dikerjakan",
    className: "bg-indigo-50 text-indigo-700"
  },
  WAITING_RESULT: {
    label: "Menunggu Hasil",
    className: "bg-cyan-50 text-cyan-700"
  },
  REVISION_REQUESTED: {
    label: "Meminta Revisi",
    className: "bg-orange-50 text-orange-700"
  },
  COMPLETED: {
    label: "Selesai",
    className: "bg-emerald-50 text-emerald-700"
  },
  REJECTED: {
    label: "Ditolak",
    className: "bg-red-50 text-red-700"
  },
  CANCELLED: {
    label: "Dibatalkan",
    className: "bg-slate-200 text-slate-700"
  }
};

export const VERIFICATION_STATUS_META: Record<
  string,
  { label: string; className: string }
> = {
  UNVERIFIED: {
    label: "Belum Diverifikasi",
    className: "bg-slate-100 text-slate-700"
  },
  PENDING: {
    label: "Menunggu Pemeriksaan",
    className: "bg-amber-50 text-amber-700"
  },
  VERIFIED: {
    label: "Terverifikasi (Simulasi)",
    className: "bg-emerald-50 text-emerald-700"
  },
  REJECTED: {
    label: "Ditolak",
    className: "bg-red-50 text-red-700"
  }
};

export const PAYMENT_STATUS_META: Record<
  string,
  { label: string; className: string }
> = {
  SIMULATED_PAID: {
    label: "Lunas (Simulasi)",
    className: "bg-emerald-50 text-emerald-700"
  },
  SIMULATED_REFUNDED: {
    label: "Dikembalikan (Simulasi)",
    className: "bg-amber-50 text-amber-700"
  }
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  SIMULASI_PEMBAYARAN_KAMPUS: "Simulasi Pembayaran Kampus"
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDateID(date: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function formatDateTimeID(date: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
