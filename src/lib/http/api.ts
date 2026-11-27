import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { checkRateLimit, getClientIpKey } from '@/lib/utils/rate-limit';

export function enforceIpRateLimit(
  headers: Headers,
  scope: string,
  maxRequests: number,
  windowMs: number,
): NextResponse | null {
  const ip = getClientIpKey(headers);
  const limit = checkRateLimit(`${scope}:${ip}`, maxRequests, windowMs);
  if (limit.allowed) return null;

  return NextResponse.json(
    { error: 'Too many requests. Please try again in a moment.' },
    { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
  );
}

export async function parseValidatedBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): Promise<{ ok: true; data: z.infer<TSchema> } | { ok: false; response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input payload.' },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: parsed.data };
}
