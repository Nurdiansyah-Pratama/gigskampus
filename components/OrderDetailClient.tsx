"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  History,
  Star
} from "lucide-react";
import {
  formatDateTimeID,
  formatRupiah,
  ORDER_STATUS_META,
  type OrderStatus
} from "@/lib/constants";
import { ConfirmModal } from "@/components/ConfirmModal";

export interface OrderDetailData {
  id: string;
  orderCode: string;
  gigId: string;
  gigTitleSnapshot: string;
  amount: number;
  deliveryDaysSnapshot: number;
  maxRevisionsSnapshot: number;
  revisionsUsed: number;
  brief: string;
  notes: string | null;
  deliveryNote: string | null;
  deliveryUrl: string | null;
  rejectionReason: string | null;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  buyerId: string;
  sellerId: string;
  buyer: { id: string; name: string; email: string; faculty: string | null; major: string | null };
  seller: { id: string; name: string; email: string; faculty: string | null; major: string | null };
  review: { id: string; rating: number; comment: string; createdAt: string } | null;
  statusHistory: {
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    createdAt: string;
    actor: { id: string; name: string } | null;
  }[];
}

export function OrderDetailClient({
  currentUserId,
  initialOrder
}: {
  currentUserId: string;
  initialOrder: OrderDetailData;
}) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetailData>(initialOrder);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Action inputs
  const [rejectReason, setRejectReason] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [deliveryUrl, setDeliveryUrl] = useState("");
  const [revisionNote, setRevisionNote] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Review inputs
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const isBuyer = order.buyerId === currentUserId;
  const isSeller = order.sellerId === currentUserId;
  const statusMeta = ORDER_STATUS_META[order.status as OrderStatus] ?? {
    label: order.status,
    className: "bg-slate-100 text-slate-700"
  };

  async function runAction(
    action: string,
    payload: { note?: string; deliveryUrl?: string } = {}
  ) {
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload })
      });

      const data = (await res.json().catch(() => ({}))) as {
        order?: OrderDetailData;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error || "Gagal memproses aksi pesanan.");
        return;
      }

      setOrder(data.order);
      setSuccess("Status pesanan berhasil diperbarui.");
      setRejectReason("");
      setDeliveryNote("");
      setDeliveryUrl("");
      setRevisionNote("");
      setConfirmCancel(false);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat memperbarui pesanan.");
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      const res = await fetch(`/api/orders/${order.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: reviewComment })
      });

      const data = (await res.json().catch(() => ({}))) as {
        review?: { id: string; rating: number; comment: string; createdAt: string };
        error?: string;
      };

      if (!res.ok || !data.review) {
        setError(data.error || "Gagal mengirim ulasan.");
        return;
      }

      setOrder((prev) => ({ ...prev, review: data.review! }));
      setSuccess("Terima kasih! Ulasan Anda berhasil disimpan.");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat mengirim ulasan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245bd6] hover:underline"
        >
          <ArrowLeft size={14} />
          <span>Kembali ke Pesanan Saya</span>
        </Link>

        <span className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${statusMeta.className}`}>
          {statusMeta.label}
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={16} />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {order.orderCode}
                </span>
                <h1 className="mt-3 text-xl font-black text-[#182b5b] sm:text-2xl">
                  {order.gigTitleSnapshot}
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Dipesan pada {formatDateTimeID(order.createdAt)} • Estimasi {order.deliveryDaysSnapshot} hari •
                  Revisi terpakai {order.revisionsUsed}/{order.maxRevisionsSnapshot}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase text-slate-400">Total Harga</p>
                <p className="text-2xl font-black text-[#182b5b]">{formatRupiah(order.amount)}</p>
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Brief Pekerjaan
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-slate-700">
                  {order.brief}
                </p>
              </div>

              {order.notes && (
                <div>
                  <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Catatan Tambahan
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {order.notes}
                  </p>
                </div>
              )}

              {order.deliveryNote && (
                <div className="rounded-2xl border border-blue-100 bg-[#eff5ff]/70 p-4">
                  <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#245bd6]">
                    Hasil Pekerjaan dari Penjual
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-slate-800">
                    {order.deliveryNote}
                  </p>
                  {order.deliveryUrl && (
                    <a
                      href={order.deliveryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#2862dc] hover:underline"
                    >
                      <ExternalLink size={13} />
                      <span>Buka Tautan Hasil</span>
                    </a>
                  )}
                </div>
              )}

              {order.rejectionReason && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                  <h2 className="text-xs font-extrabold uppercase tracking-wide text-red-700">
                    Alasan Penolakan / Pembatalan
                  </h2>
                  <p className="mt-1 text-sm text-red-800">{order.rejectionReason}</p>
                </div>
              )}
            </div>
          </section>

          {/* Aksi Penjual */}
          {isSeller && (
            <section className="rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-black text-[#182b5b]">Aksi Penyedia Jasa</h2>

              {(order.status === "WAITING_CONFIRMATION" || order.status === "WAITING_SELLER") && (
                <div className="mt-4 space-y-4">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runAction("ACCEPT")}
                    className="rounded-xl bg-[#2862dc] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1e53c5] disabled:opacity-60"
                  >
                    Terima Pesanan
                  </button>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Atau Tolak Pesanan (wajib isi alasan):
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Alasan penolakan (min. 5 karakter)..."
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-red-400"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void runAction("REJECT", { note: rejectReason })}
                        className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        Tolak Pesanan
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {order.status === "ACCEPTED" && (
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runAction("START_WORK")}
                    className="rounded-xl bg-[#2862dc] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1e53c5] disabled:opacity-60"
                  >
                    Mulai Kerjakan Pesanan
                  </button>
                </div>
              )}

              {(order.status === "IN_PROGRESS" || order.status === "REVISION_REQUESTED") && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runAction("DELIVER_RESULT", {
                      note: deliveryNote,
                      deliveryUrl
                    });
                  }}
                  className="mt-4 space-y-3"
                >
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Catatan Hasil Pekerjaan *
                    </label>
                    <textarea
                      required
                      minLength={5}
                      rows={3}
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                      placeholder="Jelaskan hasil yang sudah diselesaikan..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2862dc] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Tautan File / Preview (Opsional, misal Google Drive/Figma)
                    </label>
                    <input
                      type="url"
                      value={deliveryUrl}
                      onChange={(e) => setDeliveryUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2862dc] focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-xl bg-[#2862dc] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1e53c5] disabled:opacity-60"
                  >
                    {order.status === "REVISION_REQUESTED"
                      ? "Kirim Hasil Revisi"
                      : "Kirim Hasil Pekerjaan"}
                  </button>
                </form>
              )}

              {!["WAITING_CONFIRMATION", "WAITING_SELLER", "ACCEPTED", "IN_PROGRESS", "REVISION_REQUESTED"].includes(
                order.status
              ) && (
                <p className="mt-2 text-xs text-slate-500">
                  Tidak ada aksi penjual yang tersedia pada status saat ini.
                </p>
              )}
            </section>
          )}

          {/* Aksi Pembeli */}
          {isBuyer && (
            <section className="rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-black text-[#182b5b]">Aksi Pembeli</h2>

              {(order.status === "PENDING_PAYMENT" || order.status === "WAITING_CONFIRMATION" || order.status === "ACCEPTED") && (
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmCancel(true)}
                    className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-60"
                  >
                    Batalkan Pesanan
                  </button>
                </div>
              )}

              {order.status === "WAITING_RESULT" && (
                <div className="mt-4 space-y-4">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runAction("COMPLETE")}
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    Setujui Hasil &amp; Selesaikan Pesanan
                  </button>

                  {order.revisionsUsed < order.maxRevisionsSnapshot && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Atau Ajukan Revisi (sisa {order.maxRevisionsSnapshot - order.revisionsUsed}x):
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={revisionNote}
                          onChange={(e) => setRevisionNote(e.target.value)}
                          placeholder="Jelaskan bagian yang perlu direvisi..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#2862dc]"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void runAction("REQUEST_REVISION", { note: revisionNote })}
                          className="rounded-xl bg-[#ff922e] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                        >
                          Minta Revisi
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {order.status === "COMPLETED" && !order.review && (
                <form onSubmit={submitReview} className="mt-4 space-y-3">
                  <p className="text-xs font-bold text-slate-600">
                    Pesanan telah selesai. Berikan ulasan untuk penyedia jasa:
                  </p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="rounded-lg p-1"
                        aria-label={`Beri ${star} bintang`}
                      >
                        <Star
                          size={22}
                          className={
                            star <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-600">{rating}/5</span>
                  </div>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tulis pengalaman dan kualitas hasil kerja..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2862dc] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-xl bg-[#2862dc] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1e53c5] disabled:opacity-60"
                  >
                    Kirim Ulasan
                  </button>
                </form>
              )}

              {order.review && (
                <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                  <p className="text-xs font-extrabold text-emerald-800">
                    Ulasan Anda ({order.review.rating}/5)
                  </p>
                  <p className="mt-1 text-xs text-emerald-900">{order.review.comment}</p>
                </div>
              )}

              {!["PENDING_PAYMENT", "WAITING_CONFIRMATION", "WAITING_SELLER", "ACCEPTED", "WAITING_RESULT", "COMPLETED"].includes(
                order.status
              ) && (
                <p className="mt-2 text-xs text-slate-500">
                  Tidak ada aksi pembeli yang tersedia pada status saat ini.
                </p>
              )}
            </section>
          )}
        </div>

        {/* Sidebar Info */}
        <aside className="space-y-5">
          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-black text-[#182b5b]">Pihak Terlibat</h2>
            <div className="mt-3 space-y-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-bold uppercase text-slate-400">Pembeli</p>
                <p className="mt-0.5 font-extrabold text-[#182b5b]">{order.buyer.name}</p>
                <p className="text-slate-500">
                  {[order.buyer.faculty, order.buyer.major].filter(Boolean).join(" • ") || order.buyer.email}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-bold uppercase text-slate-400">Penyedia Jasa</p>
                <p className="mt-0.5 font-extrabold text-[#182b5b]">{order.seller.name}</p>
                <p className="text-slate-500">
                  {[order.seller.faculty, order.seller.major].filter(Boolean).join(" • ") || order.seller.email}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-black text-[#182b5b]">
              <CreditCard size={16} className="text-[#2862dc]" />
              <span>Pembayaran</span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Metode: <span className="font-bold">{order.paymentMethod}</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Status: <span className="font-bold text-slate-700">{order.paymentStatus}</span>
            </p>
            {isBuyer && order.paymentStatus !== "PAID" && (
              <Link
                href={`/dashboard/orders/${order.id}/payment`}
                className="mt-3 inline-flex rounded-xl bg-[#2862dc] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1e53c5]"
              >
                Kelola Pembayaran
              </Link>
            )}
          </div>

          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-black text-[#182b5b]">
              <History size={16} className="text-[#ff922e]" />
              <span>Riwayat Status</span>
            </div>
            <div className="mt-3 space-y-3">
              {order.statusHistory.map((h) => (
                <div key={h.id} className="border-l-2 border-blue-200 pl-3 text-xs">
                  <p className="font-bold text-[#182b5b]">
                    {ORDER_STATUS_META[h.toStatus as OrderStatus]?.label ?? h.toStatus}
                  </p>
                  {h.note && <p className="mt-0.5 text-slate-600">{h.note}</p>}
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                    <Clock size={10} />
                    <span>{formatDateTimeID(h.createdAt)}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={confirmCancel}
        title="Batalkan Pesanan?"
        description="Pesanan yang sudah dibatalkan tidak dapat dikembalikan ke status aktif."
        confirmLabel="Ya, Batalkan"
        loading={busy}
        onConfirm={() => void runAction("CANCEL")}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
}
