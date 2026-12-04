"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ShoppingBag } from "lucide-react";

export function OrderCreateForm({ gigId }: { gigId: string }) {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gigId, brief, notes })
      });

      const data = (await res.json().catch(() => ({}))) as {
        order?: { id: string };
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error || "Gagal membuat pesanan.");
        setSubmitting(false);
        return;
      }

      router.push(`/dashboard/orders/${data.order.id}`);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat membuat pesanan.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="order-brief" className="mb-1 block text-xs font-bold text-slate-600">
          Brief Pekerjaan *
        </label>
        <textarea
          id="order-brief"
          required
          minLength={10}
          maxLength={1500}
          rows={3}
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder="Jelaskan kebutuhan, ukuran/format, dan target waktu..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2862dc] focus:bg-white"
        />
      </div>

      <div>
        <label htmlFor="order-notes" className="mb-1 block text-xs font-bold text-slate-600">
          Catatan Tambahan (Opsional)
        </label>
        <input
          id="order-notes"
          type="text"
          maxLength={1000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Referensi warna atau catatan khusus..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2862dc] focus:bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2862dc] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#1e53c5] disabled:opacity-60"
      >
        <ShoppingBag size={16} />
        <span>{submitting ? "Memproses Pesanan..." : "Pesan Jasa Sekarang"}</span>
      </button>
    </form>
  );
}
