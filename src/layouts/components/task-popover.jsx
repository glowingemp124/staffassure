import Badge from '@mui/material/Badge';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { usePopover, CustomPopover } from 'src/components/custom-popover';

import { useFacilityAccess } from 'src/auth/hooks';

const getTasks = ({ paths, canDecideRequests, canDecideOvertime }) => [
  { key: 'pendingOvertime', label: 'Overtime to decide', icon: 'solar:clock-circle-bold-duotone', href: canDecideOvertime && paths.overtime },
  { key: 'openPositions', label: 'Open positions', icon: 'solar:shield-check-bold-duotone', href: paths.coverage },
  { key: 'pendingRequests', label: 'Requests to review', icon: 'solar:inbox-bold-duotone', href: canDecideRequests && paths.requests },
  { key: 'openAlerts', label: 'Backup alerts waiting', icon: 'solar:bell-bing-bold-duotone', href: paths.alerts },
  { key: 'timesheetsAwaitingReview', label: 'Timesheets to review', icon: 'solar:document-text-bold-duotone', href: paths.timesheets },
  { key: 'credentialsDue', label: 'Credentials to renew', icon: 'solar:diploma-verified-bold-duotone', href: paths.credentials },
];

export function TaskPopover() {
  const access = useFacilityAccess();
  const { counts = {} } = access;
  const popover = usePopover();
  const tasks = getTasks(access).filter(({ key, href }) => href && counts[key]);

  return (
    <>
      <IconButton aria-label={`Notifications, ${tasks.length} types of tasks waiting`} onClick={popover.onOpen}>
        <Badge variant="dot" color="error" invisible={!tasks.length}>
          <Iconify icon="solar:bell-bold-duotone" width={24} />
        </Badge>
      </IconButton>
      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <Typography variant="subtitle2" sx={{ px: 1, py: 1 }}>
          Waiting on you
        </Typography>
        {!tasks.length && (
          <Typography variant="body2" sx={{ px: 1, pb: 1, color: 'text.secondary' }}>
            You’re all caught up.
          </Typography>
        )}
        <MenuList sx={{ minWidth: 260 }}>
          {tasks.map(({ key, label, icon, href }) => (
            <MenuItem key={key} component={RouterLink} href={href} onClick={popover.onClose}>
              <Iconify icon={icon} />
              <span style={{ flexGrow: 1 }}>{label}</span>
              <Label color="primary">{counts[key]}</Label>
            </MenuItem>
          ))}
        </MenuList>
      </CustomPopover>
    </>
  );
}
