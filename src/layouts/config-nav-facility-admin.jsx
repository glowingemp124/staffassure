import { paths } from 'src/routes/paths';

import { Iconify } from 'src/components/iconify';

const { root, schedule, coverage, requests, overtime, staff, timesheets, activity, settings, profile } = paths.facilityAdmin;

const createItem = (title, path, icon, options) => ({ title, path, icon: <Iconify icon={`${icon}-bold-duotone`} />, barIcon: icon, ...options });

/** `countKey` names the task count shown beside the item. */
export const navDataFacilityAdmin = [
  {
    subheader: 'Scheduling',
    items: [
      createItem('Dashboard', root, 'solar:widget-5'),
      createItem('Schedule', schedule, 'solar:calendar'),
      createItem('Coverage', coverage, 'solar:shield-check', { countKey: 'openPositions' }),
      createItem('Requests', requests, 'solar:inbox', { countKey: 'pendingRequests' }),
      createItem('Overtime', overtime, 'solar:clock-circle', { countKey: 'pendingOvertime' }),
    ],
  },
  {
    subheader: 'Workforce',
    items: [createItem('Staff', staff.root, 'solar:users-group-rounded', { deepMatch: true }), createItem('Timesheets', timesheets, 'solar:document-text')],
  },
  {
    subheader: 'System',
    items: [createItem('Activity', activity, 'solar:history'), createItem('Facility settings', settings, 'solar:settings')],
  },
];

export const accountDataFacilityAdmin = [
  { label: 'Dashboard', href: root, icon: <Iconify icon="solar:widget-5-bold-duotone" /> },
  { label: 'Profile', href: profile, icon: <Iconify icon="solar:user-circle-bold-duotone" /> },
];
