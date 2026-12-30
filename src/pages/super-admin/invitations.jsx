import { InvitationListView } from 'src/sections/super-admin/invitations';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Invitations" />
      <InvitationListView />
    </>
  );
}
