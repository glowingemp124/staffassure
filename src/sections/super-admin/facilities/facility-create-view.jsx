import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { PageHeader } from 'src/components/page-header';

import { FacilityForm } from './form';

export function FacilityCreateView() {
  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Add facility" links={[{ name: 'Facilities', href: paths.superAdmin.facilities.root }, { name: 'Add facility' }]} />
      <FacilityForm />
    </DashboardContent>
  );
}
