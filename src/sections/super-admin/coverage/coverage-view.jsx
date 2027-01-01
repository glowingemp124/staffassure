import { useSearchParams } from 'react-router-dom';

import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetOperationsQuery, useGetFacilityOperationsQuery } from 'src/store/api/super-admin-api';

import { PageHeader } from 'src/components/page-header';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import StatusTabsFilter from 'src/components/filters/status-tabs-filter';

import { ShiftList } from './shift-list';
import { CoverageBreakdown } from './coverage-breakdown';
import { UNFILLED_LIST, CALL_OUTS_LIST } from './shift-columns';
import { useOperationsDate, OperationsDatePicker } from '../operations';

const TABS = { COVERAGE: 'coverage', UNFILLED: 'unfilled', CALL_OUTS: 'call-outs' };

const TAB_OPTIONS = [
  { value: TABS.COVERAGE, label: 'Coverage', color: 'primary' },
  { value: TABS.UNFILLED, label: 'Unfilled', color: 'warning' },
  { value: TABS.CALL_OUTS, label: 'Call-outs', color: 'error' },
];

const getPercent = ({ filled, total }) => (total ? Math.round((filled / total) * 100) : 0);

export function CoverageView() {
  const { date, setDate } = useOperationsDate();
  const [searchParams, setSearchParams] = useSearchParams();
  const overview = useGetOperationsQuery({ date });

  const facilities = overview.data?.facilities ?? [];
  const facilityId = (facilities.find(({ _id }) => _id === searchParams.get('facility')) ?? facilities[0])?._id;
  const details = useGetFacilityOperationsQuery({ id: facilityId, date }, { skip: !facilityId });
  const data = details.currentData;

  const tab = TAB_OPTIONS.find(({ value }) => value === searchParams.get('tab'))?.value ?? TABS.COVERAGE;

  const setParam = (name, value) =>
    setSearchParams(
      (params) => {
        params.set(name, value);
        return params;
      },
      { replace: true }
    );

  const handleRefresh = () => {
    overview.refetch();
    if (facilityId) details.refetch();
  };

  const renderTab = () => {
    const { coverage, units, unfilled, callOuts } = data;
    if (tab === TABS.UNFILLED) return <ShiftList slots={unfilled} {...UNFILLED_LIST} />;
    if (tab === TABS.CALL_OUTS) return <ShiftList slots={callOuts} {...CALL_OUTS_LIST} />;
    return <CoverageBreakdown percent={getPercent(coverage)} coverage={coverage} unfilled={unfilled} units={units} />;
  };

  const renderContent = () => {
    const error = overview.error ?? details.error;
    if (error) return <ErrorContent error={error} onRetry={handleRefresh} />;
    if (overview.data && !facilityId) {
      return <EmptyContent filled title="No active facilities" description="A facility appears here once its admin accepts the invitation." sx={{ py: 10 }} />;
    }
    if (!data) return <Skeleton variant="rounded" height={420} />;
    if (!data.isScheduled) return <Alert severity="warning">This facility has no schedule for the selected date.</Alert>;

    const counts = { [TABS.COVERAGE]: `${getPercent(data.coverage)}%`, [TABS.UNFILLED]: data.coverage.open, [TABS.CALL_OUTS]: data.coverage.callOuts };

    return (
      <>
        <Card sx={{ mb: { xs: 1.5, sm: 3 } }}>
          <StatusTabsFilter value={tab} options={TAB_OPTIONS} onChange={(event, value) => setParam('tab', value)} getCount={(value) => counts[value]} />
        </Card>
        {renderTab()}
      </>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Coverage"
        description="See what is behind a facility’s coverage: who is missing, where and why."
        onRefresh={handleRefresh}
        isRefreshing={overview.isFetching || details.isFetching}
        action={
          <>
            {!!facilityId && (
              <TextField
                select
                size="small"
                label="Facility"
                value={facilityId}
                onChange={(event) => setParam('facility', event.target.value)}
                sx={{ width: { xs: 'auto', sm: 220 }, flexBasis: { xs: 144, sm: 'auto' } }}
              >
                {facilities.map(({ _id, name }) => (
                  <MenuItem key={_id} value={_id}>
                    {name}
                  </MenuItem>
                ))}
              </TextField>
            )}
            <OperationsDatePicker date={date} onChange={setDate} />
          </>
        }
      />
      {renderContent()}
    </DashboardContent>
  );
}
