"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, CreditCard, ShieldAlert } from "lucide-react";
import {
  formatDateTimeID,
  formatRupiah,
  PAYMENT_METHOD_META,
  PAYMENT_METHODS,
  PAYMENT_STATUS_META,
  type PaymentMethod
} from "@/lib/constants";

interface PaymentCheckoutClientProps {
  order: {
    id: string;
    orderCode: string;
    gigTitleSnapshot: string;
    amount: number;
    sellerName: string;
    status: string;
  };
  payment: {
    paymentReference: string;
    amount: number;
    paymentMethod: string;
    paymentStatus: string;
    provider: string;
    expiredAt: string | null;
  };
  gatewayConfigured: boolean;
}

export function PaymentCheckoutClient({
  order,
  payment: initialPayment,
  gatewayConfigured
}: PaymentCheckoutClientProps) {
  const router = useRouter();
  const [payment, setPayment] = useState(initialPayment);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    (PAYMENT_METHODS.includes(initialPayment.paymentMethod as PaymentMethod)
      ? initialPayment.paymentMethod
      : "VIRTUAL_ACCOUNT") as PaymentMethod
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const statusMeta = PAYMENT_STATUS_META[payment.paymentStatus] ?? {
    label: payment.paymentStatus,
    className: "bg-slate-100 text-slate-700"
  };

  async function handleSelectMethod() {
    setError("");
    setInfo("");
    setBusy(true);

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, paymentMethod: selectedMethod })
      });

      const data = (await res.json().catch(() => ({}))) as {
        payment?: typeof initialPayment;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.payment) {
        setError(data.error || "Gagal memperbarui metode pembayaran.");
        return;
      }

      setPayment(data.payment);
      setInfo(data.message || "Metode pembayaran berhasil dipilih.");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href={`/dashboard/orders/${order.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245bd6] hover:underline"
      >
        <ArrowLeft size={14} />
        <span>Kembali ke Detail Pesanan</span>
      </Link>

      <div className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {order.orderCode} • {payment.paymentReference}
            </span>
            <h1 className="mt-3 text-xl font-black text-[#182b5b] sm:text-2xl">
              Checkout Pembayaran
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {order.gigTitleSnapshot} • Penyedia: {order.sellerName}
            </p>
          </div>
          <span className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${statusMeta.className}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Harga Jasa</span>
            <span className="font-bold text-[#182b5b]">{formatRupiah(order.amount)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-black text-[#182b5b]">
            <span>Total Pembayaran</span>
            <span>{formatRupiah(payment.amount)}</span>
          </div>
          {payment.expiredAt && (
            <p className="mt-2 text-[11px] text-slate-500">
              Batas waktu pembayaran: {formatDateTimeID(payment.expiredAt)}
            </p>
          )}
        </div>

        {!gatewayConfigured && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-5 text-amber-900">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Gateway Pembayaran Belum Dikonfigurasi</p>
              <p className="mt-0.5">
                Kredensial payment gateway (`PAYMENT_GATEWAY_PROVIDER`, `PAYMENT_GATEWAY_SERVER_KEY`,
                `PAYMENT_WEBHOOK_SECRET`) belum diatur pada server. Anda tetap dapat memilih metode
                pembayaran, dan status akan berubah menjadi Lunas setelah webhook terverifikasi.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-200 bg-[#eff5ff] px-4 py-3 text-xs font-semibold text-[#245bd6]">
            <CheckCircle2 size={15} />
            <span>{info}</span>
          </div>
        )}

        {payment.paymentStatus !== "PAID" && (
          <div className="mt-6 space-y-4">
            <h2 className="text-sm font-black text-[#182b5b]">Pilih Metode Pembayaran</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const meta = PAYMENT_METHOD_META[method];
                const active = selectedMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setSelectedMethod(method)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#2862dc] bg-[#eff5ff]/70 ring-2 ring-blue-500/15"
                        : "border-slate-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#182b5b]">{meta.label}</p>
                    <p className="mt-1 text-[11px] leading-4 text-slate-500">{meta.description}</p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSelectMethod()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2862dc] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#1e53c5] disabled:opacity-60"
            >
              <CreditCard size={16} />
              <span>{busy ? "Memproses..." : "Konfirmasi Metode Pembayaran"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
