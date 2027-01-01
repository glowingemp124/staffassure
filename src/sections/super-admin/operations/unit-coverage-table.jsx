import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';

import { SHIFTS } from 'src/constants/facility';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { TableHeadCustom } from 'src/components/table';

const COLUMNS = [{ id: 'unit', label: 'Unit & floor' }, ...SHIFTS.map((shift) => ({ id: shift, label: shift }))];

export function UnitCoverageTable({ units }) {
  return (
    <Scrollbar>
      <Table sx={{ minWidth: { sm: 640 }, '& .MuiTableCell-root': { px: { xs: 1, sm: 2 } }, '& .MuiTableCell-root:first-of-type': { pl: 2 } }}>
        <TableHeadCustom headLabel={COLUMNS} />
        <TableBody>
          {units.map((unit) => (
            <TableRow key={unit.id} hover>
              <TableCell sx={{ typography: 'subtitle2' }}>{unit.name}</TableCell>
              {unit.shifts.map(({ filled, total }, index) => (
                <TableCell key={SHIFTS[index]}>
                  <Label color={filled === total ? 'success' : 'warning'}>{`${filled} / ${total}`}</Label>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Scrollbar>
  );
}
