import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';

import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import LinearProgress from '@mui/material/LinearProgress';

import { useResponsive } from 'src/hooks/use-responsive';

import { Scrollbar } from 'src/components/scrollbar';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { TableSkeleton, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { FlexibleTableToolbar } from './table-toolbar';
import { FILTER_FIELD_TYPES } from './table-filter-fields';
import { StatusTabsFilterWrapper } from './tabs-filter-wrapper';
import { FlexibleTableFiltersResult } from './table-filters-result';

const ROWS_PER_PAGE_OPTIONS = [5, 10, 25];

const sumCounts = (counts) => Object.values(counts).reduce((sum, count) => sum + count, 0);

export function DataTable({ controller, columns, filterFields, renderRow, renderListItem, minWidth = 800, tableSx, emptyTitle = 'No matching records', emptyDescription }) {
  const isPhone = useResponsive('down', 'sm');
  const { filters, dataList, meta, error, isLoading, isFetching, canReset, table } = controller;

  const statusField = filterFields.find((field) => field.type === FILTER_FIELD_TYPES.STATUS);
  const toolbarFields = filterFields.filter((field) => field !== statusField);

  const getStatusCount = (status) => (status === 'all' ? sumCounts(meta.counts ?? {}) : meta.counts?.[status] ?? 0);

  const renderFullRow = (content) => (
    <TableRow>
      <TableCell colSpan={columns.length}>{content}</TableCell>
    </TableRow>
  );

  const renderBody = () => {
    if (isLoading) return Array.from({ length: 5 }, (_, index) => <TableSkeleton key={index} />);
    if (error) return renderFullRow(<ErrorContent error={error} onRetry={controller.refetch} />);
    if (!dataList.length) return renderFullRow(<EmptyContent filled title={emptyTitle} description={emptyDescription} sx={{ py: 10 }} />);
    return dataList.map(renderRow);
  };

  const renderList = () => {
    if (isLoading) return <Skeleton variant="rounded" height={280} sx={{ mx: 2 }} />;
    if (error) return <ErrorContent error={error} onRetry={controller.refetch} />;
    if (!dataList.length) return <EmptyContent title={emptyTitle} description={emptyDescription} sx={{ py: 5 }} />;
    return (
      <Box component="ul" sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
        {dataList.map(renderListItem)}
      </Box>
    );
  };

  return (
    <Card>
      <StatusTabsFilterWrapper filterField={statusField} value={filters.state.status} onChange={controller.handleFilterChange} getCount={getStatusCount} />

      <FlexibleTableToolbar
        filterFields={toolbarFields}
        filterValues={{ ...filters.state, search: controller.searchDisplayValue }}
        onFilterChange={controller.handleFilterChange}
        onSearchChange={controller.handleSearchChange}
      />

      {canReset && (
        <FlexibleTableFiltersResult
          activeFilters={controller.activeFilters}
          totalResults={controller.totalRecords}
          onResetFilters={controller.handleResetFilters}
          onRemoveFilter={controller.handleRemoveFilter}
          sx={{ p: { xs: 2, sm: 2.5 }, pt: { xs: 0, sm: 0 } }}
        />
      )}

      <Box sx={{ position: 'relative' }}>
        {isFetching && <LinearProgress sx={{ top: 0, left: 0, right: 0, zIndex: 9, position: 'absolute' }} />}

        {isPhone && renderListItem ? (
          renderList()
        ) : (
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth, ...tableSx }}>
              <TableHeadCustom headLabel={columns} />
              <TableBody>{renderBody()}</TableBody>
            </Table>
          </Scrollbar>
        )}
      </Box>

      <TablePaginationCustom
        page={controller.currentPage}
        dense={table.dense}
        count={controller.totalRecords}
        rowsPerPage={controller.itemsPerPage}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        onPageChange={controller.handlePageChange}
        onChangeDense={table.onChangeDense}
        onRowsPerPageChange={controller.handleRowsPerPageChange}
      />
    </Card>
  );
}
