import { TestEmailProvider } from './test-adapter';
import type { EmailProvider } from './types';

export function getEmailProvider(): EmailProvider {
  // Gmail OAuth adapter remains postponed prior to launch; log safely via test adapter.
  return new TestEmailProvider();
}
