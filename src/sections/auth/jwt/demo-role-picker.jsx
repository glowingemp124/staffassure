import { useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { ROLES, ROLE_LABELS, FACILITY_ROLE_SHORT_LABELS } from 'src/constants/roles';
import { useResponsive } from 'src/hooks/use-responsive';

import { varAlpha, stylesMode } from 'src/theme/styles';
import { DEMO_ACCOUNTS } from 'src/store/mock/data/demo-accounts';

import { Iconify } from 'src/components/iconify';
import { SegmentedControl } from 'src/components/segmented-control';

const PHONE_OPTIONS = DEMO_ACCOUNTS.map(({ role, email }) => ({ value: email, label: FACILITY_ROLE_SHORT_LABELS[role] }));

const ROLE_ICONS = {
  [ROLES.FACILITY_ADMIN]: 'solar:buildings-2-bold-duotone',
  [ROLES.FACILITY_DIRECTOR]: 'solar:shield-user-bold-duotone',
  [ROLES.FACILITY_SUPERVISOR]: 'solar:clipboard-check-bold-duotone',
};

/** Fills the sign-in form with a sample account. Only shown while the app runs on mock data. */
export function DemoRolePicker({ withPassword }) {
  const { watch, reset } = useFormContext();
  const isPhone = useResponsive('down', 'sm');
  const currentEmail = watch('email');

  const selectAccount = (selectedEmail) => {
    const { email, password } = DEMO_ACCOUNTS.find((account) => account.email === selectedEmail);
    reset({ email, password: withPassword ? password : '' });
  };

  const renderRole = ({ role, email }) => {
    const isSelected = email === currentEmail;

    return (
      <ButtonBase
        key={role}
        aria-pressed={isSelected}
        onClick={() => selectAccount(email)}
        sx={{
          py: 1.5,
          px: 0.75,
          gap: 0.75,
          borderRadius: 1.5,
          border: '1px solid',
          flexDirection: 'column',
          typography: 'subtitle2',
          fontSize: 13,
          lineHeight: 1.35,
          color: isSelected ? 'primary.main' : 'text.secondary',
          borderColor: isSelected ? 'primary.main' : (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.24),
          bgcolor: (theme) => (isSelected ? varAlpha(theme.vars.palette.primary.mainChannel, 0.08) : 'transparent'),
          transition: (theme) => theme.transitions.create(['color', 'border-color', 'background-color']),
          '&:hover': { borderColor: 'primary.main' },
          [stylesMode.dark]: { color: isSelected ? 'primary.light' : 'text.secondary' },
        }}
      >
        <Iconify icon={ROLE_ICONS[role]} width={24} />
        {ROLE_LABELS[role]}
      </ButtonBase>
    );
  };

  if (isPhone) {
    return (
      <div>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Sign in as
        </Typography>
        <Box sx={{ '& > [role="group"]': { width: 1 }, '& button': { px: 0.5, height: 40, flex: '1 1 0' } }}>
          <SegmentedControl label="Sign in as" options={PHONE_OPTIONS} value={currentEmail} onChange={selectAccount} />
        </Box>
      </div>
    );
  }

  return (
    <div>
      <Typography id="demo-role-label" variant="subtitle2" sx={{ mb: 1 }}>
        Choose your role
      </Typography>
      <Box role="group" aria-labelledby="demo-role-label" sx={{ gap: 1.5, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {DEMO_ACCOUNTS.map(renderRole)}
      </Box>
    </div>
  );
}
