import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { ROLES, ROLE_LABELS } from 'src/constants/roles';
import { LANDING_SECTIONS } from 'src/layouts/landing/sections';

import { Reveal } from 'src/components/reveal';
import { IconTile } from 'src/components/icon-tile';

import { LandingSection } from './landing-section';

const ROLE_ROWS = [
  { role: ROLES.FACILITY_ADMIN, icon: 'solar:calendar-bold-duotone', description: 'Runs one facility: the schedule, staff, requests and timesheets.' },
  { role: ROLES.FACILITY_DIRECTOR, icon: 'solar:shield-check-bold-duotone', description: 'Oversees the schedule and decides on overtime.' },
  { role: ROLES.FACILITY_SUPERVISOR, icon: 'solar:clipboard-list-bold-duotone', description: 'Handles the day-to-day schedule with limited permissions.' },
];

export function RoleList() {
  return (
    <LandingSection id={LANDING_SECTIONS.ROLES.id} title="Everyone sees what they’re responsible for">
      <Box component="ul">
        {ROLE_ROWS.map(({ role, icon, description }, index) => (
          <Box key={role} component="li" sx={{ borderTop: '1px solid', borderColor: 'divider', '&:last-of-type': { borderBottom: '1px solid', borderBottomColor: 'divider' } }}>
            <Reveal order={index}>
              <Box
                sx={{
                  py: { xs: 2, sm: 3 },
                  display: 'grid',
                  alignItems: 'center',
                  columnGap: { xs: 1.5, sm: 3 },
                  gridTemplateColumns: { xs: 'auto minmax(0, 1fr)', md: 'auto minmax(0, 1fr) minmax(0, 1.6fr)' },
                }}
              >
                <IconTile icon={icon} sx={{ gridRow: { xs: '1 / 3', md: 'auto' }, alignSelf: { xs: 'start', md: 'center' } }} />
                <Typography variant="h5" component="h3">
                  {ROLE_LABELS[role]}
                </Typography>
                <Typography sx={{ color: 'text.secondary' }}>{description}</Typography>
              </Box>
            </Reveal>
          </Box>
        ))}
      </Box>
    </LandingSection>
  );
}
