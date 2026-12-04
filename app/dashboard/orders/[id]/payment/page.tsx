import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPaymentProvider } from "@/lib/payment/provider";
import { prisma } from "@/lib/prisma";
import { PaymentCheckoutClient } from "@/components/PaymentCheckoutClient";

export default async function OrderPaymentPage({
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
      payment: true,
      seller: { select: { name: true } }
    }
  });

  if (!order || order.buyerId !== user.id) {
    notFound();
  }

  const provider = getPaymentProvider();
  const payment = order.payment ?? {
    paymentReference: `PAY-${order.orderCode}`,
    amount: order.amount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    provider: provider.name,
    expiredAt: null
  };

  return (
    <PaymentCheckoutClient
      order={{
        id: order.id,
        orderCode: order.orderCode,
        gigTitleSnapshot: order.gigTitleSnapshot,
        amount: order.amount,
        sellerName: order.seller.name,
        status: order.status
      }}
      payment={{
        paymentReference: payment.paymentReference,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        paymentStatus: payment.paymentStatus,
        provider: payment.provider,
        expiredAt: payment.expiredAt ? payment.expiredAt.toISOString() : null
      }}
      gatewayConfigured={provider.isConfigured()}
    />
  );
}
