import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';
import { LANDING_SECTIONS } from 'src/layouts/landing/sections';

import { Label } from 'src/components/label';
import { Reveal } from 'src/components/reveal';
import { AnimatedBar } from 'src/components/animated-bar';
import { InitialsAvatar } from 'src/components/initials-avatar';

import { LandingSection } from './landing-section';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const GAPS_BY_SHIFT = [
  { shift: 'Day', levels: [1, 2, 3, 3, 2, 1, 2] },
  { shift: 'Evening', levels: [5, 2, 3, 4, 6, 5, 2] },
  { shift: 'Overnight', levels: [2, 3, 4, 2, 3, 6, 4] },
];

const REQUESTS = [
  { name: 'Maya Chen', type: 'Shift pickup', status: 'Approved', color: 'success' },
  { name: 'Grace Lopez', type: 'Time off', status: 'Pending', color: 'warning' },
  { name: 'Jay Patel', type: 'Shift swap', status: 'Pending', color: 'warning' },
];

const CREDENTIALS = [
  { name: 'Aria Green', status: 'Expires in 27 days', color: 'warning' },
  { name: 'Adam Fox', status: 'Valid', color: 'success' },
];

const TIMESHEETS = [
  { name: 'Nora Stone', hours: '8h', note: 'On time' },
  { name: 'Iris Patel', hours: '7.7h', note: '18 min late' },
];

function FeatureCard({ title, description, order, columns, children }) {
  return (
    <Reveal order={order} sx={{ gridColumn: { md: `span ${columns}` } }}>
      <Card sx={{ p: { xs: 2, sm: 3 }, gap: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column' }}>
        <div>
          <Typography variant="h5" component="h3">
            {title}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5, maxWidth: 460, color: 'text.secondary' }}>
            {description}
          </Typography>
        </div>
        <Box aria-hidden sx={{ mt: 'auto' }}>
          {children}
        </Box>
      </Card>
    </Reveal>
  );
}

function PersonRow({ name, detail, end }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <InitialsAvatar name={name} sx={{ width: 36, height: 36 }} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" noWrap>
          {name}
        </Typography>
        {detail && (
          <Typography variant="caption" component="p" noWrap sx={{ color: 'text.secondary' }}>
            {detail}
          </Typography>
        )}
      </Box>
      {end}
    </Stack>
  );
}

function GapHeatmap() {
  return (
    <Box sx={{ gap: { xs: 0.5, sm: 0.75 }, display: 'grid', alignItems: 'center', gridTemplateColumns: { xs: '60px repeat(7, 1fr)', sm: '80px repeat(7, 1fr)' } }}>
      <span />
      {DAYS.map((day) => (
        <Typography key={day} variant="caption" sx={{ textAlign: 'center', color: 'text.secondary' }}>
          {day}
        </Typography>
      ))}
      {GAPS_BY_SHIFT.map(({ shift, levels }) => [
        <Typography key={shift} variant="caption" sx={{ color: 'text.secondary' }}>
          {shift}
        </Typography>,
        ...levels.map((level, index) => (
          <Box
            key={`${shift}-${DAYS[index]}`}
            sx={{ borderRadius: 1, height: { xs: 32, sm: 44 }, bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08 + level * 0.14) }}
          />
        )),
      ])}
    </Box>
  );
}

function OvertimeCheck() {
  return (
    <>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="subtitle2">36h planned</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          40h limit
        </Typography>
      </Stack>
      <AnimatedBar percent={90} height={8} />
      <Label color="warning" sx={{ mt: 2 }}>
        8h more needs director approval
      </Label>
    </>
  );
}

export function Features() {
  return (
    <LandingSection id={LANDING_SECTIONS.FEATURES.id} title="Built around the problems of a care floor" sx={{ bgcolor: 'background.neutral' }}>
      <Box sx={{ gap: { xs: 1.5, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(12, minmax(0, 1fr))' } }}>
        <FeatureCard columns={7} title="See when gaps happen" description="Unfilled positions by weekday and shift, so you know which ones to staff first.">
          <GapHeatmap />
        </FeatureCard>

        <FeatureCard columns={5} order={1} title="Decide requests in one list" description="Pickups, swaps and time off. Approving one updates the schedule for you.">
          <Stack spacing={1.5}>
            {REQUESTS.map(({ name, type, status, color }) => (
              <PersonRow key={name} name={name} detail={type} end={<Label color={color}>{status}</Label>} />
            ))}
          </Stack>
        </FeatureCard>

        <FeatureCard columns={4} title="Catch overtime first" description="Assignments over 40 hours go to the director before anyone works them.">
          <OvertimeCheck />
        </FeatureCard>

        <FeatureCard columns={4} order={1} title="Track credentials" description="Expiring ones are flagged, and expired staff can’t be assigned.">
          <Stack spacing={1.5}>
            {CREDENTIALS.map(({ name, status, color }) => (
              <PersonRow key={name} name={name} end={<Label color={color}>{status}</Label>} />
            ))}
          </Stack>
        </FeatureCard>

        <FeatureCard columns={4} order={2} title="Approve timesheets" description="Compare worked and scheduled hours, then export approved ones to CSV.">
          <Stack spacing={1.5}>
            {TIMESHEETS.map(({ name, hours, note }) => (
              <PersonRow key={name} name={name} detail={note} end={<Typography variant="subtitle2">{hours}</Typography>} />
            ))}
          </Stack>
        </FeatureCard>
      </Box>
    </LandingSection>
  );
}
