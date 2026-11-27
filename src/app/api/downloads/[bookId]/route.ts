import { enforceIpRateLimit } from '@/lib/http/api';
import { deliverWatermarkedBookPdf } from '@/lib/http/reader-delivery';
import { getClientIpKey } from '@/lib/utils/rate-limit';

export async function GET(request: Request, context: { params: Promise<{ bookId: string }> }) {
  const limited = enforceIpRateLimit(request.headers, 'pdf-download', 10, 60_000);
  if (limited) return limited;

  const { bookId } = await context.params;
  return deliverWatermarkedBookPdf(bookId, 'download', getClientIpKey(request.headers));
}
