import { Fragment } from 'react';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';

import { stylesMode } from 'src/theme/styles';
import { fDate, today } from 'src/utils/format-time';

import { Scrollbar } from 'src/components/scrollbar';

import { SlotButton } from './slot-button';

const POSITION_WIDTH = 124;

const stickyCell = { left: 0, zIndex: 2, position: 'sticky', bgcolor: 'background.paper' };

export function ScheduleBoard({ days, units, slots, onSelect }) {
  const currentDate = today('YYYY-MM-DD');
  const findSlot = (unitId, position, date) => slots.find((slot) => slot.unitId === unitId && slot.position === position && slot.shift.date === date);

  const renderPosition = (unit, { position, shift: { label } }) => (
    <TableRow key={position}>
      <TableCell sx={{ ...stickyCell, typography: 'body2', color: 'text.secondary', whiteSpace: 'nowrap' }}>{label}</TableCell>
      {days.map(({ date }) => {
        const slot = findSlot(unit.id, position, date);
        return (
          <TableCell key={date}>
            {slot ? (
              <SlotButton slot={slot} onClick={() => onSelect(slot)} />
            ) : (
              <Box sx={{ textAlign: 'center', color: 'text.disabled' }} aria-label="Not scheduled">
                —
              </Box>
            )}
          </TableCell>
        );
      })}
    </TableRow>
  );

  return (
    <Scrollbar>
      <Table
        sx={{
          minWidth: 1040,
          tableLayout: 'fixed',
          '& .MuiTableCell-root': { px: 0.5, py: 0.5, borderBottom: 0 },
          '& .MuiTableCell-root:first-of-type': { pl: 2.5 },
          '& .MuiTableCell-root:last-of-type': { pr: 2 },
        }}
      >
        <TableHead>
          <TableRow>
            <TableCell sx={{ ...stickyCell, width: POSITION_WIDTH, bgcolor: 'background.neutral' }}>Position</TableCell>
            {days.map(({ date }) => (
              <TableCell
                key={date}
                align="center"
                aria-current={date === currentDate ? 'date' : undefined}
                sx={{ height: 44, ...(date === currentDate && { color: 'primary.main', [stylesMode.dark]: { color: 'primary.light' } }) }}
              >
                {fDate(date, 'ddd D')}
                {date === currentDate && ' · Today'}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {units.map((unit) => {
            const unitSlots = slots.filter(({ unitId }) => unitId === unit.id);
            const positions = unitSlots.filter(({ shift }) => shift.date === unitSlots[0].shift.date);
            return (
              <Fragment key={unit.id}>
                <TableRow>
                  <TableCell colSpan={days.length + 1} sx={{ pt: '16px !important', typography: 'subtitle2' }}>
                    {unit.name}
                  </TableCell>
                </TableRow>
                {positions.map((slot) => renderPosition(unit, slot))}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </Scrollbar>
  );
}
