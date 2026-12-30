import { AlertsView } from 'src/sections/facility-admin/alerts';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Backup alerts" />
      <AlertsView />
    </>
  );
}
