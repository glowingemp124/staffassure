import { ShiftLengthsView } from 'src/sections/facility-admin/workforce-tools';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Shift lengths" />
      <ShiftLengthsView />
    </>
  );
}
