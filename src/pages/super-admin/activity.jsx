import { ActivityListView } from 'src/sections/super-admin/activity';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Activity" />
      <ActivityListView />
    </>
  );
}
