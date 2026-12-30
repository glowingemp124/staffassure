import { CredentialsView } from 'src/sections/facility-admin/credentials';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Credentials" />
      <CredentialsView />
    </>
  );
}
