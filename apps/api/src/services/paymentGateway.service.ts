import crypto from "crypto";
import { env } from "../config/env";

export interface GatewayOrderResult {
  provider: string;
  orderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string;
  notes: {
    reservation_ref: string;
    plot_no: string;
    project_slug: string;
  };
  checkoutConfig: {
    upiQrEnabled: boolean;
    upiIntentEnabled: boolean;
    cardsIndiaOnly: boolean;
    internationalCardsDisabled: boolean;
    netBankingEnabled: boolean;
  };
}

export interface GatewayRefundResult {
  refundId: string;
  status: "processed" | "pending";
  amountPaise: number;
}

class PaymentGatewayService {
  isEnabled(): boolean {
    return env.paymentGatewayEnabled;
  }

  async createOrder(params: {
    reservationRef: string;
    plotNo: string;
    projectSlug: string;
    amountPaise: number;
  }): Promise<GatewayOrderResult> {
    if (!this.isEnabled()) {
      throw new Error("PAYMENT_GATEWAY_DISABLED");
    }

    const orderId = `order_sp_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    return {
      provider: env.paymentGatewayProvider,
      orderId,
      amountPaise: params.amountPaise,
      currency: "INR",
      keyId: env.paymentGatewayKeyId,
      notes: {
        reservation_ref: params.reservationRef,
        plot_no: params.plotNo,
        project_slug: params.projectSlug,
      },
      checkoutConfig: {
        upiQrEnabled: true,
        upiIntentEnabled: true,
        cardsIndiaOnly: true,
        internationalCardsDisabled: true,
        netBankingEnabled: true,
      },
    };
  }

  signWebhookPayload(rawBody: string): string {
    return crypto
      .createHmac("sha256", env.paymentGatewayWebhookSecret)
      .update(rawBody)
      .digest("hex");
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = this.signWebhookPayload(rawBody);
    try {
      return crypto.timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(signatureHeader, "utf8"));
    } catch {
      return false;
    }
  }

  async refundPayment(params: {
    gatewayPaymentId: string;
    amountPaise: number;
    reason: string;
  }): Promise<GatewayRefundResult> {
    const refundId = `rfnd_sp_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    return {
      refundId,
      status: "processed",
      amountPaise: params.amountPaise,
    };
  }

  async checkOrderCaptured(_gatewayOrderId: string): Promise<{ captured: boolean; paymentId?: string }> {
    // In sandbox mode, orders are captured only via verified webhooks or sandbox checkout trigger.
    // Live Razorpay/Cashfree adapter plugs in here via HTTPS order lookup before block release.
    return { captured: false };
  }
}

export const paymentGateway = new PaymentGatewayService();
