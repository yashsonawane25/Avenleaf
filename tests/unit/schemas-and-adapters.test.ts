import { describe, expect, it } from 'vitest';
import { RazorpayDeferredAdapter } from '@/lib/adapters/payment/razorpay-stub';
import { TestPaymentProvider } from '@/lib/adapters/payment/test-adapter';
import { ConfigurationError } from '@/lib/env';
import { generateWatermarkedPdf } from '@/lib/pdf/watermark';
import {
  adminBookSchema,
  cartMutationSchema,
  checkoutCreateSchema,
  readerProgressSchema,
} from '@/lib/validation/schemas';

describe('Zod validation schemas', () => {
  it('requires exactly one target on cart mutations', () => {
    expect(
      cartMutationSchema.safeParse({ bookId: '550e8400-e29b-41d4-a716-446655440000' }).success,
    ).toBe(true);
    expect(cartMutationSchema.safeParse({}).success).toBe(false);
    expect(
      cartMutationSchema.safeParse({
        bookId: '550e8400-e29b-41d4-a716-446655440000',
        bundleId: '550e8400-e29b-41d4-a716-446655440001',
      }).success,
    ).toBe(false);
  });

  it('restricts checkout mode to sandbox test and validates admin book metadata', () => {
    expect(checkoutCreateSchema.safeParse({ idempotencyKey: 'checkout-request-one' }).success).toBe(
      true,
    );
    expect(
      checkoutCreateSchema.safeParse({ idempotencyKey: 'checkout-request-one', mode: 'razorpay' })
        .success,
    ).toBe(false);

    expect(
      adminBookSchema.safeParse({
        slug: 'systems-architecture-field-manual',
        title: 'Systems Architecture Field Manual',
        shortDescription: 'Concise engineering reference for resilient distributed systems.',
        fullDescription: 'Comprehensive multi-chapter technical monograph on cloud architecture.',
        pageCount: 280,
        priceMinor: 149900,
      }).success,
    ).toBe(true);

    expect(
      readerProgressSchema.safeParse({ currentPage: 12, theme: 'sepia', zoom: 1.25 }).success,
    ).toBe(true);
  });
});

describe('payment adapters & server-side PDF watermarking', () => {
  it('handles sandbox orders without charging live rails and blocks deferred Razorpay', async () => {
    const testAdapter = new TestPaymentProvider();
    const order = await testAdapter.createOrder({
      orderId: 'ord-1',
      orderNumber: 'AVL-1001',
      amountMinor: 149900,
      currency: 'INR',
      customerEmail: 'reader@avenleaf.example',
    });

    expect(order.immediateStatus).toBe('test_paid');
    expect(order.providerOrderId).toBe('test_ord_AVL-1001');

    const deferred = new RazorpayDeferredAdapter();
    await expect(deferred.createOrder()).rejects.toBeInstanceOf(ConfigurationError);
    await expect(deferred.verifyWebhook()).rejects.toBeInstanceOf(ConfigurationError);
  });

  it('generates and re-stamps valid watermarked PDF documents with WinAnsi normalization', async () => {
    const firstPass = await generateWatermarkedPdf({
      existingPdfBytes: null,
      bookTitle: 'Systems — Foundations \u20B91,499',
      subtitle: 'Resilient Design \u00B7 Second Edition',
      authorName: 'Aarav Menon',
      shortDescription: 'Architectural patterns for production software teams.',
      fullDescription: 'Deep technical handbook covering queues, idempotency, and observability.',
      excerptMarkdown: '# Preface\nDeterministic engineering starts cleanly.',
      tableOfContents: [{ chapter: 'Chapter 1 \u2014 Boundaries', pages: '1-24' }],
      recipientEmail: 'reader@example.com',
      licenseCode: 'LIC-TEST-001',
      orderReference: 'AVL-TEST-99',
    });

    const header = new TextDecoder().decode(firstPass.slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(firstPass.byteLength).toBeGreaterThan(1500);

    const restamped = await generateWatermarkedPdf({
      existingPdfBytes: firstPass,
      bookTitle: 'Systems — Foundations',
      authorName: 'Aarav Menon',
      shortDescription: 'Architectural patterns',
      fullDescription: 'Deep technical handbook',
      tableOfContents: [],
      recipientEmail: 'reader@example.com',
      licenseCode: 'LIC-TEST-001',
    });

    expect(new TextDecoder().decode(restamped.slice(0, 5))).toBe('%PDF-');
    expect(restamped.byteLength).toBeGreaterThanOrEqual(firstPass.byteLength);
  });
});
