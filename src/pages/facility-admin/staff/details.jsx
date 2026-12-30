import { StaffDetailsView } from 'src/sections/facility-admin/staff';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Staff profile" />
      <StaffDetailsView />
    </>
  );
}
