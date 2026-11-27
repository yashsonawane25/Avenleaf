export interface PaymentCreateInput {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  customerEmail: string;
}

export interface PaymentCreateResult {
  provider: 'test' | 'razorpay';
  mode: 'test' | 'live';
  providerOrderId: string;
  immediateStatus: 'test_paid' | 'pending';
  checkoutPayload?: Record<string, string>;
}

export interface PaymentWebhookResult {
  verified: boolean;
  providerEventId: string;
  eventType: string;
  providerOrderId?: string;
}

export interface PaymentProvider {
  readonly id: 'test' | 'razorpay';
  readonly isLiveEnabled: boolean;
  createOrder(input: PaymentCreateInput): Promise<PaymentCreateResult>;
  verifyWebhook(rawBody: string, signature: string | null): Promise<PaymentWebhookResult>;
}
