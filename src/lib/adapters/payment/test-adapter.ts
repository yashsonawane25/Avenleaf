import type {
  PaymentCreateInput,
  PaymentCreateResult,
  PaymentProvider,
  PaymentWebhookResult,
} from './types';

export class TestPaymentProvider implements PaymentProvider {
  public readonly id = 'test' as const;
  public readonly isLiveEnabled = false;

  public async createOrder(input: PaymentCreateInput): Promise<PaymentCreateResult> {
    await Promise.resolve();
    return {
      provider: 'test',
      mode: 'test',
      providerOrderId: `test_ord_${input.orderNumber}`,
      immediateStatus: 'test_paid',
      checkoutPayload: {
        mode: 'sandbox_test',
        label: 'Test Sandbox Settlement (Live Razorpay Deferred)',
      },
    };
  }

  public async verifyWebhook(rawBody: string): Promise<PaymentWebhookResult> {
    await Promise.resolve();
    return {
      verified: false,
      providerEventId: `ignored_test_${rawBody.length}`,
      eventType: 'test.ignored',
    };
  }
}
