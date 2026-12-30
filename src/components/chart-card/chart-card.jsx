import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';

import { useBoolean } from 'src/hooks/use-boolean';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { TableHeadCustom } from 'src/components/table';
import { EmptyContent } from 'src/components/empty-content';

export function ChartCard({ title, subheader, columns, rows, height = 280, isLoading, emptyTitle = 'No data yet', action, children, sx }) {
  const table = useBoolean();
  const toggleLabel = table.value ? 'Show chart' : 'Show as table';

  const renderContent = () => {
    if (isLoading) return <Skeleton variant="rounded" height={height} />;
    if (!rows.length) return <EmptyContent title={emptyTitle} sx={{ height }} />;
    if (!table.value) return children;

    return (
      <Scrollbar sx={{ height }}>
        <Table size="small" stickyHeader>
          <TableHeadCustom headLabel={columns} />
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell key={column.id}>{row[column.id]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Scrollbar>
    );
  };

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', ...sx }}>
      <CardHeader
        title={title}
        subheader={subheader}
        sx={{ ...(action && { '& .MuiCardHeader-action': { gridRow: { xs: 3 }, gridColumn: { xs: '1 / -1' }, mt: { xs: 1.5, sm: -0.5 } } }) }}
        action={
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
            {action}
            <Tooltip title={toggleLabel}>
              <IconButton size="small" aria-label={toggleLabel} aria-pressed={table.value} onClick={table.onToggle}>
                <Iconify icon={table.value ? 'solar:chart-2-bold' : 'solar:list-bold'} />
              </IconButton>
            </Tooltip>
          </Stack>
        }
      />
      <Box sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 2, sm: 2.5 }, flexGrow: 1 }}>{renderContent()}</Box>
    </Card>
  );
}
