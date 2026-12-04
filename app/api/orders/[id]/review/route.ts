import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNotification, recordActivity } from "@/lib/activity";

export async function POST(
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
    if (!body) {
      return NextResponse.json({ error: "Data ulasan tidak valid." }, { status: 400 });
    }

    const rating = Number(body.rating);
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating harus berupa angka 1 sampai 5." },
        { status: 400 }
      );
    }

    if (comment.length < 5 || comment.length > 1000) {
      return NextResponse.json(
        { error: "Ulasan minimal 5 karakter (maksimal 1000 karakter)." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: context.params.id },
      include: { review: true }
    });

    if (!order || order.buyerId !== user.id) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin memberi ulasan untuk pesanan ini." },
        { status: 403 }
      );
    }

    if (order.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Ulasan hanya dapat diberikan setelah pesanan selesai." },
        { status: 400 }
      );
    }

    if (order.review) {
      return NextResponse.json(
        { error: "Pesanan ini sudah diberi ulasan." },
        { status: 409 }
      );
    }

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          rating,
          comment,
          orderId: order.id,
          gigId: order.gigId,
          reviewerId: user.id
        }
      });

      await createNotification(tx, {
        userId: order.sellerId,
        title: "Ulasan Baru Diterima",
        message: `${user.name} memberikan rating ${rating}/5 untuk pesanan ${order.orderCode}.`,
        type: "REVIEW_RECEIVED",
        link: `/dashboard/orders/${order.id}`
      });

      await recordActivity(tx, {
        userId: order.sellerId,
        type: "REVIEW_RECEIVED",
        description: `Menerima ulasan ${rating}/5 pada jasa "${order.gigTitleSnapshot}".`,
        link: `/gigs/${order.gigId}`
      });

      return created;
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Order review POST error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim ulasan." },
      { status: 500 }
    );
  }
}
