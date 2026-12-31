import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';

import { pluralize } from 'src/utils/facility';

import { Iconify } from 'src/components/iconify';

import { StaffFormDialog } from '../staff';

const { alerts, employeeApp, credentials, attendance, workforceTools } = paths.facilityAdmin;

export function QuickTools({ credentialsDue }) {
  const inviteDialog = useBoolean();

  const tools = [
    { label: 'Invite staff', icon: 'solar:user-plus-bold-duotone', onClick: inviteDialog.onTrue },
    { label: 'Mobile preview', icon: 'solar:smartphone-bold-duotone', href: employeeApp },
    { label: 'Backup alerts', icon: 'solar:bell-bing-bold-duotone', href: alerts },
    { label: credentialsDue ? `${pluralize(credentialsDue, 'credential')} due` : 'Credentials', icon: 'solar:diploma-verified-bold-duotone', href: credentials },
    { label: 'Attendance', icon: 'solar:chart-square-bold-duotone', href: attendance },
    { label: 'All tools', icon: 'solar:widget-add-bold-duotone', href: workforceTools },
  ];

  return (
    <>
    <Box
      role="group"
      aria-label="Workforce tools"
      sx={{ gap: { xs: 1, sm: 1.5 }, mb: { xs: 1.5, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' } }}
    >
      {tools.map(({ label, icon, href, onClick }) => (
        <ButtonBase
          key={label}
          onClick={onClick}
          {...(href && { component: RouterLink, href })}
          sx={{
            p: { xs: 1, sm: 1.5 },
            gap: { xs: 0.5, sm: 1.25 },
            borderRadius: 1.5,
            textAlign: 'center',
            bgcolor: 'background.paper',
            typography: { xs: 'caption', sm: 'subtitle2' },
            flexDirection: { xs: 'column', sm: 'row' },
            boxShadow: (theme) => theme.customShadows.card,
            transition: (theme) => theme.transitions.create('color'),
            '& svg': { color: 'primary.main' },
            '&:hover': { color: 'primary.main' },
          }}
        >
          <Iconify icon={icon} width={22} />
          {label}
        </ButtonBase>
      ))}
    </Box>
    {inviteDialog.value && <StaffFormDialog isInvite onClose={inviteDialog.onFalse} />}
    </>
  );
}
