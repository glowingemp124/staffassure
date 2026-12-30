import { AttendanceView } from 'src/sections/facility-admin/attendance';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Attendance" />
      <AttendanceView />
    </>
  );
}
