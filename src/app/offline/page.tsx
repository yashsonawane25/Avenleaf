import { StatusScreen } from '@/components/layout/StatusScreen';

export default function OfflinePage() {
  return (
    <StatusScreen
      code="Offline Mode"
      title="You appear to be offline"
      description="Reconnect to the internet to browse editions, sync reading notes, or stream watermarked books."
      primaryHref="/"
      primaryLabel="Retry Connection"
    />
  );
}
