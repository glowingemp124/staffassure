import { DashboardView } from 'src/sections/facility-director/dashboard';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Dashboard" />
      <DashboardView />
    </>
  );
}
