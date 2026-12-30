import { OvertimeView } from 'src/sections/facility-admin/overtime';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Overtime" />
      <OvertimeView />
    </>
  );
}
