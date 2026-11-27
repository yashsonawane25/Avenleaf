import { getServerCommerceEnv } from '@/lib/env';
import { RazorpayDeferredAdapter } from './razorpay-stub';
import { TestPaymentProvider } from './test-adapter';
import type { PaymentProvider } from './types';

export function getPaymentProvider(): PaymentProvider {
  const { salesEnabled, paymentAdapter } = getServerCommerceEnv();
  if (salesEnabled && paymentAdapter === 'razorpay') {
    return new RazorpayDeferredAdapter();
  }
  return new TestPaymentProvider();
}
