import { AvailabilityView } from 'src/sections/facility-admin/availability';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Availability" />
      <AvailabilityView />
    </>
  );
}
