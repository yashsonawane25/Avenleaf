import { NextResponse } from 'next/server';
import { getPaymentProvider } from '@/lib/adapters/payment';
import { ConfigurationError } from '@/lib/env';

export async function POST(request: Request) {
  const provider = getPaymentProvider();
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature');

  try {
    const verification = await provider.verifyWebhook(rawBody, signature);
    return NextResponse.json({ ok: true, verification });
  } catch (err) {
    if (err instanceof ConfigurationError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json({ error: 'Webhook verification failed.' }, { status: 400 });
  }
}
