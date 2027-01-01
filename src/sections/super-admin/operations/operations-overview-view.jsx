import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Skeleton from '@mui/material/Skeleton';
import Button from '@mui/material/Button';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useResponsive } from 'src/hooks/use-responsive';

import { pluralize } from 'src/utils/facility';

import { DashboardContent } from 'src/layouts/dashboard';
import { CARE_TYPE_LABELS } from 'src/constants/facility';
import { useGetOperationsQuery } from 'src/store/api/super-admin-api';

import { ListItemRow } from 'src/components/list-item-row';
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { PageHeader } from 'src/components/page-header';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { CoverageMeter } from 'src/components/coverage-meter';
import { TableSkeleton, TableHeadCustom } from 'src/components/table';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';

import { OperationsStats } from './operations-stats';
import { useOperationsDate } from './use-operations-date';
import { OperationsDatePicker } from './operations-date-picker';

const COLUMNS = [
  { id: 'facility', label: 'Facility' },
  { id: 'coverage', label: 'Published coverage', width: 220 },
  { id: 'open', label: 'Unfilled' },
  { id: 'callOuts', label: 'Call-outs' },
  { id: 'requests', label: 'Pending requests' },
  { id: 'actions', label: '', width: 130 },
];

export function OperationsOverviewView() {
  const router = useRouter();
  const isPhone = useResponsive('down', 'sm');
  const { date, setDate } = useOperationsDate();
  const { data, error, isLoading, isFetching, refetch } = useGetOperationsQuery({ date });

  const getDetailsPath = (id) => `${paths.superAdmin.operations.details(id)}?date=${date}`;

  const renderRow = ({ _id, name, careType, isScheduled, coverage, pendingRequests }) => (
    <ClickableTableRow key={_id} onOpen={() => router.push(getDetailsPath(_id))}>
      <TableCell>
        <Typography variant="subtitle2">{name}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {CARE_TYPE_LABELS[careType]}
        </Typography>
      </TableCell>
      <TableCell>{isScheduled ? <CoverageMeter filled={coverage.filled} total={coverage.total} /> : 'No schedule for this date'}</TableCell>
      <TableCell>{isScheduled ? <Label color={coverage.open ? 'warning' : 'success'}>{coverage.open}</Label> : '—'}</TableCell>
      <TableCell>{isScheduled ? coverage.callOuts : '—'}</TableCell>
      <TableCell>{pendingRequests}</TableCell>
      <TableCell>
        <Button component={RouterLink} href={getDetailsPath(_id)} size="small">
          View details
        </Button>
      </TableCell>
    </ClickableTableRow>
  );

  const renderListItem = ({ _id, name, isScheduled, coverage, pendingRequests }) => (
    <ListItemRow
      key={_id}
      onOpen={() => router.push(getDetailsPath(_id))}
      title={name}
      href={getDetailsPath(_id)}
      label={isScheduled && <Label color={coverage.open ? 'warning' : 'success'}>{coverage.open ? `${coverage.open} open` : 'Full'}</Label>}
      meta={[isScheduled ? pluralize(coverage.callOuts, 'call-out') : 'No schedule for this date', pluralize(pendingRequests, 'pending request')].join(', ')}
    >
      {isScheduled && (
        <Box sx={{ my: 1 }}>
          <CoverageMeter filled={coverage.filled} total={coverage.total} />
        </Box>
      )}
    </ListItemRow>
  );

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    return (
      <>
        <OperationsStats coverage={data?.totals} pendingOvertime={data?.totals.pendingOvertime} isLoading={isLoading} />

        <Card>
          <CardHeader
            title="Active facilities"
            subheader="Coverage and call-outs are for the selected date. Requests and overtime cover the current schedule."
            action={
              <Button component={RouterLink} href={paths.superAdmin.facilities.root} size="small" variant="outlined">
                Manage facilities
              </Button>
            }
            sx={{ mb: { xs: 2, sm: 3 } }}
          />
          {isPhone ? (
            <Box component="ul" sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
              {isLoading ? <Skeleton variant="rounded" height={160} sx={{ m: 2 }} /> : data?.facilities.map(renderListItem)}
            </Box>
          ) : (
            <Scrollbar>
              <Table sx={{ minWidth: 860 }}>
                <TableHeadCustom headLabel={COLUMNS} />
                <TableBody>
                  {isLoading && [0, 1, 2].map((key) => <TableSkeleton key={key} />)}
                  {data?.facilities.map(renderRow)}
                </TableBody>
              </Table>
            </Scrollbar>
          )}
          {data?.facilities.length === 0 && (
            <EmptyContent title="No active facilities" description="A facility appears here once its admin accepts the invitation." sx={{ py: 8 }} />
          )}
        </Card>

        {!!data?.pendingInvitations && (
          <Card sx={{ mt: { xs: 1.5, sm: 3 }, p: { xs: 2, sm: 3 } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1.5, sm: 2 }} alignItems={{ sm: 'center' }} justifyContent="space-between">
              <div>
                <Typography variant="h6">Facility access</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {pluralize(data.pendingInvitations, 'pending invitation')} across all facilities.
                </Typography>
              </div>
              <Button component={RouterLink} href={paths.superAdmin.invitations} variant="outlined">
                Review invitations
              </Button>
            </Stack>
          </Card>
        )}
      </>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Operations overview"
        description="Daily staffing coverage across every active facility."
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          <>
            <OperationsDatePicker date={date} onChange={setDate} />
            <Button component={RouterLink} href={paths.superAdmin.facilities.new} variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />}>
              Add facility
            </Button>
          </>
        }
      />
      {renderContent()}
    </DashboardContent>
  );
}
