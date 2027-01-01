import { CoverageView } from 'src/sections/super-admin/coverage';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Coverage" />
      <CoverageView />
    </>
  );
}
