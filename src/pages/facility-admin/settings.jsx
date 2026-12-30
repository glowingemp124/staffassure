import { SettingsView } from 'src/sections/facility-admin/settings';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Facility settings" />
      <SettingsView />
    </>
  );
}
