import { EmployeeAppView } from 'src/sections/facility-admin/employee-app';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Mobile preview" />
      <EmployeeAppView />
    </>
  );
}
