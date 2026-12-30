import { OperationsOverviewView } from 'src/sections/super-admin/operations';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Operations" />
      <OperationsOverviewView />
    </>
  );
}
