import { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { pluralize } from 'src/utils/facility';

import { varAlpha } from 'src/theme/styles';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EASE } from 'src/components/animate/ease';
import { AnimatedBar } from 'src/components/animated-bar';

import { DEMO_DAYS, DEMO_GAPS, DEMO_ROWS, DEMO_TOTAL, DEMO_OVERTIME_HOURS } from './schedule-demo-data';

const GAP_KEYS = Object.keys(DEMO_GAPS);
const PHONE_HIDDEN_DAYS = ['Mon', 'Fri'];

const hideOnPhone = (day) => PHONE_HIDDEN_DAYS.includes(day) && { display: { xs: 'none', sm: 'flex' } };

const cellSx = {
  px: { xs: 0.625, sm: 1.25 },
  minWidth: 0,
  height: { xs: 40, sm: 44 },
  display: 'flex',
  borderRadius: 1,
  textAlign: 'left',
  border: '1px solid',
  typography: 'subtitle2',
  whiteSpace: 'nowrap',
  fontSize: { xs: 'clamp(10.5px, 3.3vw, 12px)', sm: 14 },
  alignItems: 'center',
  justifyContent: 'flex-start',
};

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: EASE },
};

function StaffCell({ name, isDraft, day }) {
  return (
    <Box sx={{ ...cellSx, ...hideOnPhone(day), borderColor: isDraft ? 'info.main' : 'divider', ...(isDraft && { borderStyle: 'dashed' }) }}>
      <Box component={isDraft ? m.span : 'span'} {...(isDraft && fade)} sx={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
        {name}
      </Box>
    </Box>
  );
}

function GapCell({ gap, isSelected, onSelect }) {
  const color = gap.isCallOut ? 'error' : 'warning';

  return (
    <ButtonBase
      aria-pressed={isSelected}
      aria-label={`${gap.isCallOut ? 'Call-out' : 'Open'}: ${gap.title}`}
      onClick={onSelect}
      sx={{
        ...cellSx,
        borderColor: `${color}.main`,
        bgcolor: (theme) => varAlpha(theme.vars.palette[color].mainChannel, 0.12),
        transition: (theme) => theme.transitions.create(['background-color', 'box-shadow']),
        '&:hover': { bgcolor: (theme) => varAlpha(theme.vars.palette[color].mainChannel, 0.24) },
        '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: 2, outlineColor: 'primary.main' },
        ...(isSelected && { boxShadow: (theme) => `0 0 0 2px ${theme.vars.palette[color].main}` }),
      }}
    >
      {gap.isCallOut ? 'Call-out' : 'Open'}
    </ButtonBase>
  );
}

function CandidateButton({ name, hours, onClick }) {
  const isOvertime = hours >= DEMO_OVERTIME_HOURS;

  return (
    <ButtonBase
      disabled={isOvertime}
      onClick={onClick}
      sx={{
        py: 1,
        px: { xs: 1, sm: 1.5 },
        minWidth: 0,
        display: 'block',
        borderRadius: 1,
        textAlign: 'left',
        border: '1px solid',
        borderColor: 'divider',
        transition: (theme) => theme.transitions.create(['border-color', 'background-color']),
        '&:hover, &.Mui-focusVisible': { borderColor: 'primary.main', bgcolor: 'action.hover' },
        '&.Mui-disabled': { borderStyle: 'dashed', color: 'text.secondary' },
      }}
    >
      <Typography variant="subtitle2" noWrap>
        {name}
      </Typography>
      <Typography variant="caption" component="p" noWrap sx={{ color: 'text.secondary' }}>
        {isOvertime ? 'Overtime' : `${hours}h this week`}
      </Typography>
    </ButtonBase>
  );
}

function DemoMessage({ icon, color, title, description, action }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ height: 1 }}>
      <Iconify icon={icon} width={28} sx={{ flexShrink: 0, color }} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="subtitle2">{title}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      </Box>
      {action}
    </Stack>
  );
}

export function ScheduleDemo() {
  const [cover, setCover] = useState({});
  const [selectedKey, setSelectedKey] = useState(null);
  const [isPublished, setIsPublished] = useState(false);

  const openCount = GAP_KEYS.length - Object.keys(cover).length;
  const filled = DEMO_TOTAL - openCount;
  const percent = (filled / DEMO_TOTAL) * 100;
  const selectedGap = DEMO_GAPS[selectedKey];

  const handleAssign = (name) => {
    setCover({ ...cover, [selectedKey]: name });
    setSelectedKey(null);
  };

  const handleRestart = () => {
    setCover({});
    setIsPublished(false);
  };

  const renderPanel = () => {
    if (selectedGap) {
      return (
        <m.div key={selectedKey} {...fade}>
          <Typography variant="subtitle2" noWrap>
            {selectedGap.title}
          </Typography>
          <Typography variant="caption" component="p" noWrap sx={{ mb: 1, color: 'text.secondary' }}>
            {selectedGap.reason}. Who can cover it?
          </Typography>
          <Box sx={{ gap: 1, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {selectedGap.candidates.map((candidate) => (
              <CandidateButton key={candidate.name} {...candidate} onClick={() => handleAssign(candidate.name)} />
            ))}
          </Box>
        </m.div>
      );
    }

    if (isPublished) {
      return (
        <m.div key="published" {...fade} style={{ height: '100%' }}>
          <DemoMessage
            icon="solar:verified-check-bold"
            color="success.main"
            title="Week published"
            description="Every position is covered."
            action={
              <Button size="small" variant="outlined" color="inherit" onClick={handleRestart} sx={{ flexShrink: 0 }}>
                Start again
              </Button>
            }
          />
        </m.div>
      );
    }

    if (!openCount) {
      return (
        <m.div key="ready" {...fade} style={{ height: '100%' }}>
          <DemoMessage
            icon="solar:check-circle-bold"
            color="success.main"
            title="All positions filled"
            description={`${pluralize(GAP_KEYS.length, 'draft')} ready to publish.`}
            action={
              <Button variant="contained" color="primary" onClick={() => setIsPublished(true)} sx={{ flexShrink: 0 }}>
                Publish
              </Button>
            }
          />
        </m.div>
      );
    }

    return (
      <m.div key="prompt" {...fade} style={{ height: '100%' }}>
        <DemoMessage
          icon="solar:cursor-square-bold"
          color="primary.main"
          title={openCount === GAP_KEYS.length ? 'Try it: fill this week' : 'Nice, keep going'}
          description={`${pluralize(openCount, 'position')} still open. Choose one to see who can cover it.`}
        />
      </m.div>
    );
  };

  return (
    <Card role="group" aria-label="Interactive schedule example" sx={{ borderRadius: { xs: 2, sm: 2.5 }, p: { xs: 1.75, sm: 3 }, boxShadow: '0 32px 64px -20px rgba(0, 0, 0, 0.4)' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" noWrap>
            Assisted Living, Floor 2
          </Typography>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
            Day shift, 7 AM–3 PM
          </Typography>
        </Box>
        <Label color={openCount ? 'warning' : 'success'}>{openCount ? `${openCount} open` : 'Covered'}</Label>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 1.5, mb: 2 }}>
        <AnimatedBar percent={percent} sx={{ flexGrow: 1 }} />
        <Typography variant="subtitle2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {percent}%
        </Typography>
      </Stack>

      <Box
        sx={{
          gap: 0.75,
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: { xs: '52px repeat(3, minmax(0, 1fr))', sm: '96px repeat(5, minmax(0, 1fr))' },
        }}
      >
        <span />
        {DEMO_DAYS.map((day) => (
          <Typography key={day} variant="caption" sx={{ ...hideOnPhone(day), justifyContent: 'center', textAlign: 'center', color: 'text.secondary' }}>
            {day}
          </Typography>
        ))}

        {DEMO_ROWS.map(({ position, staff }, rowIndex) => [
          <Typography key={position} variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
            {position}
          </Typography>,
          ...staff.map((name, dayIndex) => {
            const key = `${rowIndex}-${dayIndex}`;
            const day = DEMO_DAYS[dayIndex];
            if (name || cover[key]) return <StaffCell key={key} name={name ?? cover[key]} isDraft={!name && !isPublished} day={day} />;
            return <GapCell key={key} gap={DEMO_GAPS[key]} isSelected={key === selectedKey} onSelect={() => setSelectedKey(key === selectedKey ? null : key)} />;
          }),
        ])}
      </Box>

      <Box aria-live="polite" sx={{ mt: 2, pt: 2, height: 124, borderTop: '1px dashed', borderColor: 'divider' }}>
        <AnimatePresence mode="wait" initial={false}>
          {renderPanel()}
        </AnimatePresence>
      </Box>
    </Card>
  );
}
