"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ReceiptText, Store } from "lucide-react";
import {
  formatDateID,
  formatRupiah,
  ORDER_STATUS_META,
  type OrderStatus
} from "@/lib/constants";

export interface OrderSummary {
  id: string;
  orderCode: string;
  gigTitleSnapshot: string;
  amount: number;
  status: string;
  createdAt: string;
  buyerId: string;
  sellerId: string;
  buyerName: string;
  sellerName: string;
}

interface OrdersClientProps {
  currentUserId: string;
  orders: OrderSummary[];
}

const FILTER_OPTIONS = [
  { key: "ALL", label: "Semua Pesanan" },
  { key: "WAITING_CONFIRMATION", label: "Menunggu Konfirmasi" },
  { key: "ACCEPTED", label: "Diterima" },
  { key: "IN_PROGRESS", label: "Sedang Dikerjakan" },
  { key: "WAITING_RESULT", label: "Menunggu Hasil" },
  { key: "REVISION_REQUESTED", label: "Meminta Revisi" },
  { key: "COMPLETED", label: "Selesai" },
  { key: "REJECTED_OR_CANCELLED", label: "Ditolak / Dibatalkan" }
];

export function OrdersClient({ currentUserId, orders }: OrdersClientProps) {
  const [roleTab, setRoleTab] = useState<"buyer" | "seller">("buyer");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const buyerOrders = orders.filter((o) => o.buyerId === currentUserId);
  const sellerOrders = orders.filter((o) => o.sellerId === currentUserId);

  const activeList = roleTab === "buyer" ? buyerOrders : sellerOrders;
  const filteredList = activeList.filter((o) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "REJECTED_OR_CANCELLED") {
      return o.status === "REJECTED" || o.status === "CANCELLED";
    }
    return o.status === statusFilter;
  });

  return (
    <div className="space-y-5">
      {/* 2 Bagian: Pembeli & Penjual */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setRoleTab("buyer")}
          className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            roleTab === "buyer"
              ? "bg-[#142b62] text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
          }`}
        >
          Sebagai Pembeli ({buyerOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setRoleTab("seller")}
          className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            roleTab === "seller"
              ? "bg-[#142b62] text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
          }`}
        >
          Sebagai Penjual ({sellerOrders.length})
        </button>
      </div>

      {/* Filter Status */}
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setStatusFilter(opt.key)}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
              statusFilter === opt.key
                ? "border-[#2862dc] bg-[#2862dc] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#245bd6]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Daftar Pesanan */}
      {filteredList.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#eff5ff] text-[#245bd6]">
            <ReceiptText size={22} />
          </div>
          <h2 className="mt-4 text-base font-black text-[#182b5b]">
            Tidak Ada Pesanan
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
            {roleTab === "buyer"
              ? "Belum ada pesanan pada filter ini. Jelajahi katalog jasa mahasiswa untuk memesan layanan."
              : "Belum ada pesanan masuk pada filter ini."}
          </p>
          {roleTab === "buyer" && (
            <Link
              href="/gigs"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2862dc] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1e53c5]"
            >
              <Store size={15} />
              <span>Jelajah Jasa</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((order) => {
            const st = ORDER_STATUS_META[order.status as OrderStatus] ?? {
              label: order.status,
              className: "bg-slate-100 text-slate-700"
            };

            return (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-blue-200"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {order.orderCode}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.className}`}>
                      {st.label}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatDateID(order.createdAt)}
                    </span>
                  </div>

                  <h3 className="mt-2 truncate text-base font-extrabold text-[#182b5b]">
                    {order.gigTitleSnapshot}
                  </h3>

                  <p className="mt-1 text-xs text-slate-600">
                    Pembeli: <span className="font-semibold text-slate-800">{order.buyerName}</span> •
                    Penjual: <span className="font-semibold text-slate-800">{order.sellerName}</span>
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-base font-black text-[#182b5b]">{formatRupiah(order.amount)}</p>
                  </div>
                  <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2862dc] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1e53c5]"
                  >
                    <span>Detail</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
