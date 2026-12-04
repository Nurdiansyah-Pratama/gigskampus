import crypto from "node:crypto";
import type { PaymentMethod } from "@/lib/constants";

export interface CreateChargeInput {
  orderCode: string;
  paymentReference: string;
  amount: number;
  paymentMethod: PaymentMethod;
  buyerName: string;
  buyerEmail: string;
}

export interface CreateChargeResult {
  configured: boolean;
  provider: string;
  providerTransactionId: string | null;
  paymentStatus: "WAITING_FOR_PAYMENT" | "FAILED";
  message: string;
}

export interface PaymentProvider {
  readonly name: string;
  isConfigured(): boolean;
  createCharge(input: CreateChargeInput): Promise<CreateChargeResult>;
  verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean;
}

class UnconfiguredGatewayProvider implements PaymentProvider {
  readonly name = "UNCONFIGURED";

  isConfigured(): boolean {
    return false;
  }

  async createCharge(input: CreateChargeInput): Promise<CreateChargeResult> {
    return {
      configured: false,
      provider: this.name,
      providerTransactionId: null,
      paymentStatus: "WAITING_FOR_PAYMENT",
      message: `Metode ${input.paymentMethod} dipilih. Gateway pembayaran belum dikonfigurasi pada environment server.`
    };
  }

  verifyWebhookSignature(): boolean {
    return false;
  }
}

class HmacGatewayProvider implements PaymentProvider {
  readonly name: string;
  private readonly webhookSecret: string;

  constructor(name: string, webhookSecret: string) {
    this.name = name;
    this.webhookSecret = webhookSecret;
  }

  isConfigured(): boolean {
    return Boolean(process.env.PAYMENT_GATEWAY_SERVER_KEY && this.webhookSecret);
  }

  async createCharge(input: CreateChargeInput): Promise<CreateChargeResult> {
    return {
      configured: false,
      provider: this.name,
      providerTransactionId: null,
      paymentStatus: "WAITING_FOR_PAYMENT",
      message: `Konfigurasi ${this.name} tersedia, tetapi adapter API charge belum diimplementasikan.`
    };
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
    if (!signatureHeader || !this.webhookSecret) return false;
    const expected = crypto
      .createHmac("sha256", this.webhookSecret)
      .update(rawBody)
      .digest("hex");

    const providedBuf = Buffer.from(signatureHeader, "utf8");
    const expectedBuf = Buffer.from(expected, "utf8");
    if (providedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(providedBuf, expectedBuf);
  }
}

export function getPaymentProvider(): PaymentProvider {
  const providerName = process.env.PAYMENT_GATEWAY_PROVIDER?.trim();
  const serverKey = process.env.PAYMENT_GATEWAY_SERVER_KEY?.trim();
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();

  if (providerName && serverKey && webhookSecret) {
    return new HmacGatewayProvider(providerName, webhookSecret);
  }

  return new UnconfiguredGatewayProvider();
}
