import { DashboardView } from 'src/sections/super-admin/dashboard';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Dashboard" />
      <DashboardView />
    </>
  );
}
