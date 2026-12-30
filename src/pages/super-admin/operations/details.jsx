import { OperationsFacilityView } from 'src/sections/super-admin/operations';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Facility operations" />
      <OperationsFacilityView />
    </>
  );
}
