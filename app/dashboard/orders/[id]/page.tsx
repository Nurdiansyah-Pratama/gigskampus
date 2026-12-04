import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  OrderDetailClient,
  type OrderDetailData
} from "@/components/OrderDetailClient";

export default async function OrderDetailPage({
  params
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      gig: { select: { title: true } },
      buyer: { select: { id: true, name: true, email: true, faculty: true, major: true } },
      seller: { select: { id: true, name: true, email: true, faculty: true, major: true } },
      review: true,
      payment: true,
      statusHistory: {
        orderBy: { createdAt: "asc" },
        include: { actor: { select: { id: true, name: true } } }
      }
    }
  });

  if (!order || (order.buyerId !== user.id && order.sellerId !== user.id)) {
    notFound();
  }

  const serialized: OrderDetailData = {
    id: order.id,
    orderCode: order.orderCode,
    gigId: order.gigId,
    gigTitleSnapshot: order.gigTitleSnapshot || order.gig.title,
    amount: order.amount,
    deliveryDaysSnapshot: order.deliveryDaysSnapshot,
    maxRevisionsSnapshot: order.maxRevisionsSnapshot,
    revisionsUsed: order.revisionsUsed,
    brief: order.brief,
    notes: order.notes,
    deliveryNote: order.deliveryNote,
    deliveryUrl: order.deliveryUrl,
    rejectionReason: order.rejectionReason,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    buyerId: order.buyerId,
    sellerId: order.sellerId,
    buyer: order.buyer,
    seller: order.seller,
    review: order.review
      ? {
          id: order.review.id,
          rating: order.review.rating,
          comment: order.review.comment,
          createdAt: order.review.createdAt.toISOString()
        }
      : null,
    statusHistory: order.statusHistory.map((h) => ({
      id: h.id,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      note: h.note,
      createdAt: h.createdAt.toISOString(),
      actor: h.actor
    }))
  };

  return <OrderDetailClient currentUserId={user.id} initialOrder={serialized} />;
}
