import { deliverWatermarkedBookPdf } from '@/lib/http/reader-delivery';
import { getClientIpKey } from '@/lib/utils/rate-limit';

export async function GET(request: Request, context: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await context.params;
  return deliverWatermarkedBookPdf(bookId, 'reader_stream', getClientIpKey(request.headers));
}
