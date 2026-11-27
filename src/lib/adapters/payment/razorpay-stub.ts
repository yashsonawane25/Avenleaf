import { ConfigurationError } from '@/lib/env';
import type { PaymentProvider } from './types';

export class RazorpayDeferredAdapter implements PaymentProvider {
  public readonly id = 'razorpay' as const;
  public readonly isLiveEnabled = false;

  public async createOrder(): Promise<never> {
    await Promise.resolve();
    throw new ConfigurationError(
      'RAZORPAY_KEY_SECRET',
      'Live Razorpay checkout is postponed and disabled (AVENLEAF_SALES_ENABLED=false). Use Test Sandbox Checkout or enable live credentials at launch.',
    );
  }

  public async verifyWebhook(): Promise<never> {
    await Promise.resolve();
    throw new ConfigurationError(
      'RAZORPAY_WEBHOOK_SECRET',
      'Razorpay webhook verification is inactive while AVENLEAF_SALES_ENABLED=false.',
    );
  }
}
