import { ActivityListView } from 'src/sections/facility-admin/activity';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Activity" />
      <ActivityListView />
    </>
  );
}
