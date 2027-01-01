import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';

import { useResponsive } from 'src/hooks/use-responsive';

import { Scrollbar } from 'src/components/scrollbar';
import { TableHeadCustom } from 'src/components/table';
import { ListItemRow } from 'src/components/list-item-row';
import { EmptyContent } from 'src/components/empty-content';

/** One day's shifts: a dense table, or a list on phones. Each column reads its own value with `render`. */
export function ShiftList({ slots, columns, getListItem, emptyTitle }) {
  const isPhone = useResponsive('down', 'sm');

  const renderRows = () => {
    if (!slots.length) return <EmptyContent title={emptyTitle} sx={{ py: { xs: 5, sm: 10 } }} />;

    if (isPhone) {
      return (
        <Box component="ul">
          {slots.map((slot) => (
            <ListItemRow key={slot.id} {...getListItem(slot)} />
          ))}
        </Box>
      );
    }

    return (
      <Scrollbar>
        <Table size="small" sx={{ minWidth: 960, '& td': { whiteSpace: 'nowrap' } }}>
          <TableHeadCustom headLabel={columns} />
          <TableBody>
            {slots.map((slot) => (
              <TableRow key={slot.id} hover>
                {columns.map(({ id, render }) => (
                  <TableCell key={id}>{render(slot)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Scrollbar>
    );
  };

  return <Card>{renderRows()}</Card>;
}
