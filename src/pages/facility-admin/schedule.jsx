import { ScheduleView } from 'src/sections/facility-admin/schedule';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Schedule" />
      <ScheduleView />
    </>
  );
}
