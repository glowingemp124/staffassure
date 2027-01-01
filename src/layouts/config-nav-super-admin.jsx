import { paths } from 'src/routes/paths';

import { Iconify } from 'src/components/iconify';

export const navDataSuperAdmin = [
  {
    subheader: 'Platform',
    items: [
      { title: 'Dashboard', path: paths.superAdmin.root, icon: <Iconify icon="solar:widget-5-bold-duotone" />, barIcon: 'solar:widget-5' },
      { title: 'Operations', path: paths.superAdmin.operations.root, icon: <Iconify icon="solar:chart-square-bold-duotone" />, barIcon: 'solar:chart-square', deepMatch: true },
      { title: 'Coverage', path: paths.superAdmin.coverage, icon: <Iconify icon="solar:shield-check-bold-duotone" />, barIcon: 'solar:shield-check' },
      { title: 'Facilities', path: paths.superAdmin.facilities.root, icon: <Iconify icon="solar:buildings-2-bold-duotone" />, barIcon: 'solar:buildings-2', deepMatch: true },
      { title: 'Invitations', path: paths.superAdmin.invitations, icon: <Iconify icon="solar:letter-bold-duotone" />, barIcon: 'solar:letter' },
      { title: 'Activity', path: paths.superAdmin.activity, icon: <Iconify icon="solar:history-bold-duotone" />, barIcon: 'solar:history' },
    ],
  },
];

export const accountDataSuperAdmin = [
  { label: 'Dashboard', href: paths.superAdmin.root, icon: <Iconify icon="solar:widget-5-bold-duotone" /> },
  { label: 'Profile', href: paths.superAdmin.profile, icon: <Iconify icon="solar:user-circle-bold-duotone" /> },
];
