import { ProfileView } from 'src/sections/profile';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Profile" />
      <ProfileView />
    </>
  );
}
