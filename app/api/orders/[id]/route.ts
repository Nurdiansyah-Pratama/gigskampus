import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNotification, recordActivity } from "@/lib/activity";

type OrderAction =
  | "ACCEPT"
  | "REJECT"
  | "START_WORK"
  | "DELIVER_RESULT"
  | "REQUEST_REVISION"
  | "COMPLETE"
  | "CANCEL";

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    const order = await prisma.order.findUnique({
      where: { id: context.params.id },
      include: {
        gig: { select: { id: true, title: true, slug: true } },
        buyer: {
          select: { id: true, name: true, email: true, faculty: true, major: true }
        },
        seller: {
          select: { id: true, name: true, email: true, faculty: true, major: true }
        },
        review: true,
        statusHistory: {
          orderBy: { createdAt: "asc" },
          include: { actor: { select: { id: true, name: true } } }
        }
      }
    });

    if (!order || (order.buyerId !== user.id && order.sellerId !== user.id)) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error("Order GET [id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail pesanan." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body || typeof body.action !== "string") {
      return NextResponse.json({ error: "Aksi pesanan tidak valid." }, { status: 400 });
    }

    const action = body.action as OrderAction;
    const note = typeof body.note === "string" ? body.note.trim() : "";
    const deliveryUrl =
      typeof body.deliveryUrl === "string" && body.deliveryUrl.trim()
        ? body.deliveryUrl.trim()
        : null;

    const order = await prisma.order.findUnique({
      where: { id: context.params.id },
      include: {
        buyer: { select: { id: true, name: true } },
        seller: { select: { id: true, name: true } },
        payment: true
      }
    });

    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const isBuyer = order.buyerId === user.id;
    const isSeller = order.sellerId === user.id;
    if (!isBuyer && !isSeller) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke pesanan ini." },
        { status: 403 }
      );
    }

    let nextStatus = order.status;
    let historyNote = note;
    let notifTargetId = isSeller ? order.buyerId : order.sellerId;
    let notifTitle = "";
    let notifMessage = "";
    let notifType = "INFO";
    let activityType = "ORDER_UPDATED";
    let activityDesc = "";
    const updateData: Record<string, unknown> = {};

    switch (action) {
      case "ACCEPT": {
        if (!isSeller) {
          return NextResponse.json({ error: "Hanya penjual yang dapat menerima pesanan." }, { status: 403 });
        }
        if (order.status !== "WAITING_SELLER" && order.status !== "WAITING_CONFIRMATION") {
          return NextResponse.json({ error: "Pesanan belum siap untuk diterima." }, { status: 400 });
        }
        if (order.payment?.paymentStatus !== "PAID" && order.paymentStatus !== "PAID") {
          return NextResponse.json({ error: "Pesanan baru dapat diterima setelah pembayaran terverifikasi." }, { status: 400 });
        }
        nextStatus = "ACCEPTED";
        historyNote = note || "Pesanan diterima oleh penyedia jasa.";
        notifTitle = "Pesanan Diterima";
        notifMessage = `${order.seller.name} menerima pesanan ${order.orderCode}.`;
        notifType = "ORDER_ACCEPTED";
        activityType = "ORDER_ACCEPTED";
        activityDesc = `Menerima pesanan ${order.orderCode} (${order.gigTitleSnapshot}).`;
        break;
      }

      case "REJECT": {
        if (!isSeller) {
          return NextResponse.json({ error: "Hanya penjual yang dapat menolak pesanan." }, { status: 403 });
        }
        if (order.status !== "WAITING_SELLER" && order.status !== "WAITING_CONFIRMATION") {
          return NextResponse.json({ error: "Pesanan belum siap untuk ditolak." }, { status: 400 });
        }
        if (note.length < 5) {
          return NextResponse.json({ error: "Alasan penolakan minimal 5 karakter." }, { status: 400 });
        }
        nextStatus = "REJECTED";
        updateData.rejectionReason = note;
        historyNote = `Ditolak: ${note}`;
        notifTitle = "Pesanan Ditolak";
        notifMessage = `${order.seller.name} menolak pesanan ${order.orderCode}: ${note}`;
        notifType = "ORDER_REJECTED";
        activityType = "ORDER_REJECTED";
        activityDesc = `Menolak pesanan ${order.orderCode}.`;
        break;
      }

      case "START_WORK": {
        if (!isSeller) {
          return NextResponse.json({ error: "Hanya penjual yang dapat memulai pekerjaan." }, { status: 403 });
        }
        if (order.status !== "ACCEPTED" && order.status !== "REVISION_REQUESTED") {
          return NextResponse.json({ error: "Status pesanan belum siap untuk dikerjakan." }, { status: 400 });
        }
        nextStatus = "IN_PROGRESS";
        historyNote = note || "Penyedia jasa mulai mengerjakan pesanan.";
        notifTitle = "Pekerjaan Dimulai";
        notifMessage = `${order.seller.name} mulai mengerjakan pesanan ${order.orderCode}.`;
        notifType = "ORDER_STARTED";
        activityType = "ORDER_STARTED";
        activityDesc = `Memulai pengerjaan pesanan ${order.orderCode}.`;
        break;
      }

      case "DELIVER_RESULT": {
        if (!isSeller) {
          return NextResponse.json({ error: "Hanya penjual yang dapat mengirim hasil." }, { status: 403 });
        }
        if (order.status !== "IN_PROGRESS" && order.status !== "REVISION_REQUESTED") {
          return NextResponse.json({ error: "Hasil hanya dapat dikirim saat pesanan sedang dikerjakan atau direvisi." }, { status: 400 });
        }
        if (note.length < 5) {
          return NextResponse.json({ error: "Catatan hasil pekerjaan minimal 5 karakter." }, { status: 400 });
        }
        nextStatus = "WAITING_RESULT";
        updateData.deliveryNote = note;
        updateData.deliveryUrl = deliveryUrl;
        historyNote = `Hasil pekerjaan dikirim: ${note}`;
        notifTitle = "Hasil Pekerjaan Dikirim";
        notifMessage = `${order.seller.name} telah mengirim hasil untuk pesanan ${order.orderCode}. Silakan tinjau.`;
        notifType = "ORDER_DELIVERED";
        activityType = "ORDER_DELIVERED";
        activityDesc = `Mengirim hasil pekerjaan untuk pesanan ${order.orderCode}.`;
        break;
      }

      case "REQUEST_REVISION": {
        if (!isBuyer) {
          return NextResponse.json({ error: "Hanya pembeli yang dapat meminta revisi." }, { status: 403 });
        }
        if (order.status !== "WAITING_RESULT") {
          return NextResponse.json({ error: "Revisi hanya dapat diminta setelah hasil dikirim." }, { status: 400 });
        }
        if (order.revisionsUsed >= order.maxRevisionsSnapshot) {
          return NextResponse.json({ error: "Batas maksimal revisi untuk pesanan ini sudah tercapai." }, { status: 400 });
        }
        if (note.length < 5) {
          return NextResponse.json({ error: "Catatan permintaan revisi minimal 5 karakter." }, { status: 400 });
        }
        nextStatus = "REVISION_REQUESTED";
        updateData.revisionsUsed = order.revisionsUsed + 1;
        historyNote = `Permintaan revisi #${order.revisionsUsed + 1}: ${note}`;
        notifTitle = "Permintaan Revisi";
        notifMessage = `${order.buyer.name} meminta revisi pada pesanan ${order.orderCode}: ${note}`;
        notifType = "ORDER_REVISION";
        activityType = "ORDER_REVISION";
        activityDesc = `Mengajukan revisi untuk pesanan ${order.orderCode}.`;
        break;
      }

      case "COMPLETE": {
        if (!isBuyer) {
          return NextResponse.json({ error: "Hanya pembeli yang dapat menyelesaikan pesanan." }, { status: 403 });
        }
        if (order.status !== "WAITING_RESULT") {
          return NextResponse.json({ error: "Pesanan hanya dapat diselesaikan setelah hasil dikirim." }, { status: 400 });
        }
        nextStatus = "COMPLETED";
        historyNote = note || "Hasil pekerjaan disetujui dan pesanan selesai.";
        notifTitle = "Pesanan Selesai";
        notifMessage = `${order.buyer.name} menyetujui hasil dan menyelesaikan pesanan ${order.orderCode}.`;
        notifType = "ORDER_COMPLETED";
        activityType = "ORDER_COMPLETED";
        activityDesc = `Menyelesaikan pesanan ${order.orderCode} (${order.gigTitleSnapshot}).`;
        break;
      }

      case "CANCEL": {
        if (!isBuyer) {
          return NextResponse.json({ error: "Hanya pembeli yang dapat membatalkan pesanan." }, { status: 403 });
        }
        if (
          order.status !== "PENDING_PAYMENT" &&
          order.status !== "WAITING_CONFIRMATION" &&
          order.status !== "WAITING_SELLER" &&
          order.status !== "ACCEPTED"
        ) {
          return NextResponse.json(
            { error: "Pesanan yang sudah mulai dikerjakan tidak dapat dibatalkan." },
            { status: 400 }
          );
        }
        nextStatus = "CANCELLED";
        updateData.rejectionReason = note || "Dibatalkan oleh pembeli.";
        historyNote = note ? `Dibatalkan oleh pembeli: ${note}` : "Dibatalkan oleh pembeli.";
        notifTitle = "Pesanan Dibatalkan";
        notifMessage = `${order.buyer.name} membatalkan pesanan ${order.orderCode}.`;
        notifType = "ORDER_CANCELLED";
        activityType = "ORDER_CANCELLED";
        activityDesc = `Membatalkan pesanan ${order.orderCode}.`;
        break;
      }

      default:
        return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const saved = await tx.order.update({
        where: { id: order.id },
        data: {
          ...updateData,
          status: nextStatus,
          statusHistory: {
            create: {
              actorId: user.id,
              fromStatus: order.status,
              toStatus: nextStatus,
              note: historyNote
            }
          }
        },
        include: {
          gig: { select: { id: true, title: true, slug: true } },
          buyer: { select: { id: true, name: true, email: true, faculty: true, major: true } },
          seller: { select: { id: true, name: true, email: true, faculty: true, major: true } },
          review: true,
          statusHistory: {
            orderBy: { createdAt: "asc" },
            include: { actor: { select: { id: true, name: true } } }
          }
        }
      });

      await createNotification(tx, {
        userId: notifTargetId,
        title: notifTitle,
        message: notifMessage,
        type: notifType,
        link: `/dashboard/orders/${order.id}`
      });

      await recordActivity(tx, {
        userId: user.id,
        type: activityType,
        description: activityDesc,
        link: `/dashboard/orders/${order.id}`
      });

      return saved;
    });

    return NextResponse.json({ order: updatedOrder }, { status: 200 });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
