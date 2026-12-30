import { RequestListView } from 'src/sections/facility-admin/requests';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Requests" />
      <RequestListView />
    </>
  );
}
