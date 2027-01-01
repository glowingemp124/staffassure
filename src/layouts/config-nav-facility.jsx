import { Iconify } from 'src/components/iconify';

const createItem = (title, path, icon, options) => ({ title, path, icon: <Iconify icon={`${icon}-bold-duotone`} />, barIcon: icon, ...options });

/** Leaves out pages the role has no path for. `countKey` names the task count shown beside the item. */
export const getFacilityNav = ({ paths, canDecideRequests }) =>
  [
    {
      subheader: 'Scheduling',
      items: [
        createItem('Dashboard', paths.root, 'solar:widget-5'),
        createItem('Schedule', paths.schedule, 'solar:calendar'),
        createItem('Coverage', paths.coverage, 'solar:shield-check', { countKey: 'openPositions' }),
        createItem('Requests', canDecideRequests && paths.requests, 'solar:inbox', { countKey: 'pendingRequests' }),
        createItem('Overtime', paths.overtime, 'solar:clock-circle', { countKey: 'pendingOvertime' }),
      ],
    },
    {
      subheader: 'Workforce',
      items: [
        createItem('Staff', paths.staff?.root, 'solar:users-group-rounded', { deepMatch: true }),
        createItem('Timesheets', paths.timesheets, 'solar:document-text'),
      ],
    },
    {
      subheader: 'System',
      items: [createItem('Activity', paths.activity, 'solar:history'), createItem('Facility settings', paths.settings, 'solar:settings')],
    },
  ]
    .map((group) => ({ ...group, items: group.items.filter(({ path }) => path) }))
    .filter(({ items }) => items.length);

export const getFacilityAccountNav = ({ paths, isPeeking }) => [
  { label: 'Dashboard', href: paths.root, icon: <Iconify icon="solar:widget-5-bold-duotone" /> },
  ...(isPeeking ? [] : [{ label: 'Profile', href: paths.profile, icon: <Iconify icon="solar:user-circle-bold-duotone" /> }]),
];
