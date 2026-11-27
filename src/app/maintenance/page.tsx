import { StatusScreen } from '@/components/layout/StatusScreen';

export default function MaintenancePage() {
  return (
    <StatusScreen
      code="Scheduled Maintenance"
      title="The reading room is briefly paused"
      description="AVENLEAF is applying database and catalog updates. Please check back in a few minutes."
      primaryHref="/"
      primaryLabel="Refresh Home"
    />
  );
}
