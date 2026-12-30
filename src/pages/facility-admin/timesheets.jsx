import { TimesheetListView } from 'src/sections/facility-admin/timesheets';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Timesheets" />
      <TimesheetListView />
    </>
  );
}
