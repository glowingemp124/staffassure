import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { fDate, today } from 'src/utils/format-time';

import { EmptyContent } from 'src/components/empty-content';

import { SlotButton } from './slot-button';

/** Phone version of the board: pick a day, then see its positions as a list. */
export function ScheduleDayList({ days, units, slots, onSelect }) {
  const [selectedDate, setSelectedDate] = useState(today('YYYY-MM-DD'));
  const activeDate = days.some(({ date }) => date === selectedDate) ? selectedDate : days[0].date;
  const daySlots = slots.filter(({ shift }) => shift.date === activeDate);

  const renderDay = ({ date }) => {
    const isActive = date === activeDate;
    const hasGap = slots.some(({ shift, staff }) => shift.date === date && !staff);

    return (
      <ButtonBase
        key={date}
        aria-pressed={isActive}
        aria-label={`${fDate(date, 'dddd D MMMM')}${hasGap ? ', has open positions' : ''}`}
        onClick={() => setSelectedDate(date)}
        sx={{
          py: 0.75,
          flex: '1 1 0',
          borderRadius: 1.25,
          flexDirection: 'column',
          color: isActive ? 'primary.contrastText' : 'text.primary',
          bgcolor: isActive ? 'primary.main' : 'transparent',
          transition: (theme) => theme.transitions.create('background-color'),
        }}
      >
        <Box component="span" sx={{ fontSize: 11, lineHeight: '14px', opacity: 0.8 }}>
          {fDate(date, 'dd')}
        </Box>
        <Box component="span" sx={{ typography: 'subtitle2' }}>
          {fDate(date, 'D')}
        </Box>
        <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: hasGap ? 'warning.main' : 'transparent' }} />
      </ButtonBase>
    );
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Stack direction="row" spacing={0.25} sx={{ mb: 2, p: 0.5, borderRadius: 1.5, bgcolor: 'background.neutral' }}>
        {days.map(renderDay)}
      </Stack>

      {!daySlots.length && <EmptyContent title="Not scheduled yet" sx={{ py: 5 }} />}

      <Stack spacing={2}>
        {units
          .filter(({ id }) => daySlots.some(({ unitId }) => unitId === id))
          .map((unit) => (
            <div key={unit.id}>
              <Typography variant="subtitle2" sx={{ mb: 0.75 }}>
                {unit.name}
              </Typography>
              <Stack spacing={0.75}>
                {daySlots
                  .filter(({ unitId }) => unitId === unit.id)
                  .map((slot) => (
                    <Stack key={slot.id} direction="row" alignItems="center" spacing={1}>
                      <Typography variant="body2" sx={{ width: 84, flexShrink: 0, color: 'text.secondary' }}>
                        {slot.shift.label}
                      </Typography>
                      <SlotButton slot={slot} onClick={() => onSelect(slot)} />
                    </Stack>
                  ))}
              </Stack>
            </div>
          ))}
      </Stack>
    </Box>
  );
}
