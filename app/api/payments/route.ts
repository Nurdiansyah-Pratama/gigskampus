import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/constants";
import { getPaymentProvider } from "@/lib/payment/provider";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      orderId?: string;
      paymentMethod?: string;
    } | null;

    const orderId = body?.orderId?.trim() ?? "";
    const paymentMethod = (body?.paymentMethod?.trim().toUpperCase() ?? "") as PaymentMethod;

    if (!orderId) {
      return NextResponse.json({ error: "ID pesanan wajib diisi." }, { status: 400 });
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Metode pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        payment: true,
        buyer: { select: { name: true, email: true } }
      }
    });

    if (!order || order.buyerId !== user.id) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau bukan milik Anda." },
        { status: 404 }
      );
    }

    if (order.payment?.paymentStatus === "PAID") {
      return NextResponse.json(
        { error: "Pesanan ini sudah dibayar." },
        { status: 409 }
      );
    }

    if (order.status === "CANCELLED" || order.status === "REJECTED") {
      return NextResponse.json(
        { error: "Pesanan yang sudah dibatalkan/ditolak tidak dapat dibayar." },
        { status: 400 }
      );
    }

    const provider = getPaymentProvider();
    const paymentReference =
      order.payment?.paymentReference ?? `PAY-${order.orderCode}`;

    const charge = await provider.createCharge({
      orderCode: order.orderCode,
      paymentReference,
      amount: order.amount,
      paymentMethod,
      buyerName: order.buyer.name,
      buyerEmail: order.buyer.email
    });

    const expiredAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const payment = await prisma.$transaction(async (tx) => {
      const savedPayment = await tx.payment.upsert({
        where: { orderId: order.id },
        update: {
          paymentMethod,
          paymentStatus: charge.paymentStatus,
          provider: charge.provider,
          providerTransactionId: charge.providerTransactionId,
          expiredAt
        },
        create: {
          orderId: order.id,
          paymentReference,
          amount: order.amount,
          paymentMethod,
          paymentStatus: charge.paymentStatus,
          provider: charge.provider,
          providerTransactionId: charge.providerTransactionId,
          expiredAt
        }
      });

      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentMethod,
          paymentStatus: charge.paymentStatus
        }
      });

      return savedPayment;
    });

    return NextResponse.json(
      {
        payment,
        configured: charge.configured,
        message: charge.message
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment POST error:", error);
    return NextResponse.json(
      { error: "Gagal memproses permintaan pembayaran." },
      { status: 500 }
    );
  }
}
