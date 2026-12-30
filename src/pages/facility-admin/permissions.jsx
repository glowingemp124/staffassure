import { PermissionsView } from 'src/sections/facility-admin/workforce-tools';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Supervisor permissions" />
      <PermissionsView />
    </>
  );
}
