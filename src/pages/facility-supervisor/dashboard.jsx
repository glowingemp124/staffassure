import { DashboardView } from 'src/sections/facility-supervisor/dashboard';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Dashboard" />
      <DashboardView />
    </>
  );
}
