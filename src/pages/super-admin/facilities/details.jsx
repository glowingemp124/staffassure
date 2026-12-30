import { FacilityDetailsView } from 'src/sections/super-admin/facilities';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Facility details" />
      <FacilityDetailsView />
    </>
  );
}
