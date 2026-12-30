import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Unstable_Grid2';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import { ROLE_LABELS, FACILITY_ROLES } from 'src/constants/roles';
import { SHIFTS, INVITATION_STATUS } from 'src/constants/facility';
import { useGetFacilityOperationsQuery } from 'src/store/api/super-admin-api';

import { Label } from 'src/components/label';
import { InfoRow } from 'src/components/info-row';
import { Scrollbar } from 'src/components/scrollbar';
import { PageHeader } from 'src/components/page-header';
import { TableHeadCustom } from 'src/components/table';
import { ErrorContent } from 'src/components/error-content';
import { LoadingScreen } from 'src/components/loading-screen';

import { OperationsStats } from './operations-stats';
import { useOperationsDate } from './use-operations-date';
import { OperationsDatePicker } from './operations-date-picker';

const COLUMNS = [{ id: 'unit', label: 'Unit & floor' }, ...SHIFTS.map((shift) => ({ id: shift, label: shift }))];

const getAccountLabel = (account) => {
  if (!account) return 'Unassigned';
  return account.status === INVITATION_STATUS.ACCEPTED ? account.name : `${account.name} · Invited`;
};

export function OperationsFacilityView() {
  const { id } = useParams();
  const { date, setDate } = useOperationsDate();
  const { data, error, isLoading, isFetching, refetch } = useGetFacilityOperationsQuery({ id, date });

  const renderContent = () => {
    if (isLoading) return <LoadingScreen />;
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    const { facility, workload, coverage, units, isScheduled } = data;

    return (
      <>
        <OperationsStats coverage={coverage} pendingOvertime={workload.pendingOvertime} />

        {isScheduled ? (
          <Card sx={{ mb: { xs: 1.5, sm: 3 } }}>
            <CardHeader title="Published coverage" sx={{ mb: { xs: 1.5, sm: 3 } }} />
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
          </Card>
        ) : (
          <Alert severity="warning" sx={{ mb: 3 }}>
            This facility has no schedule for the selected date.
          </Alert>
        )}

        <Grid container spacing={{ xs: 1.5, sm: 3 }}>
          <Grid xs={12} md={6}>
            <Card sx={{ height: 1 }}>
              <CardHeader
                title="Facility team"
                action={
                  <Button component={RouterLink} href={paths.superAdmin.facilities.details(id)} size="small">
                    Manage facility
                  </Button>
                }
              />
              <CardContent>
                {FACILITY_ROLES.map((role) => (
                  <InfoRow key={role} label={ROLE_LABELS[role]} value={getAccountLabel(facility.accounts.find((account) => account.role === role))} />
                ))}
                <InfoRow label="Active employees" value={workload.activeEmployees} />
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} md={6}>
            <Card sx={{ height: 1 }}>
              <CardHeader title="Current schedule" />
              <CardContent>
                <InfoRow label="Pending staff requests" value={workload.pendingRequests} />
                <InfoRow label="Pending overtime" value={workload.pendingOvertime} />
                <InfoRow label="Time records awaiting review" value={workload.timesheetsAwaitingReview} />
                <InfoRow label="Draft shifts" value={workload.draftShifts} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title={data?.facility.name ?? 'Facility operations'}
        links={[{ name: 'Operations', href: `${paths.superAdmin.operations.root}?date=${date}` }, { name: data?.facility.name ?? 'Facility' }]}
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={<OperationsDatePicker date={date} onChange={setDate} />}
      />
      {renderContent()}
    </DashboardContent>
  );
}
