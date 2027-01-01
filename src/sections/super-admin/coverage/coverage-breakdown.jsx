import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { pluralize } from 'src/utils/facility';

import { SLOT_STATUS } from 'src/constants/workforce';

import { InfoRow } from 'src/components/info-row';
import { RadialGauge } from 'src/components/radial-gauge';
import { AnimateNumber } from 'src/components/animate';

import { UnitCoverageTable } from '../operations';

const REASONS = [
  { status: SLOT_STATUS.OPEN, label: 'Nobody assigned' },
  { status: SLOT_STATUS.CALL_OUT, label: 'Called out and not covered' },
  { status: SLOT_STATUS.DRAFT, label: 'Assigned but not published' },
  { status: SLOT_STATUS.OVERTIME, label: 'Waiting on overtime' },
];

/** Shows what makes up the coverage figure and why it is below 100%. */
export function CoverageBreakdown({ percent, coverage, unfilled, units }) {
  return (
    <Grid container spacing={{ xs: 1.5, sm: 3 }}>
      <Grid xs={12} md={5}>
        <Card sx={{ height: 1 }}>
          <CardHeader title="Coverage" subheader={`${coverage.filled} of ${pluralize(coverage.total, 'position')} filled`} />
          <CardContent>
            <RadialGauge percent={percent} sx={{ maxWidth: { xs: 180, sm: 240 } }}>
              <Typography variant="h3" component="p">
                <AnimateNumber value={percent} />%
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                covered
              </Typography>
            </RadialGauge>
          </CardContent>
        </Card>
      </Grid>
      <Grid xs={12} md={7}>
        <Card sx={{ height: 1 }}>
          <CardHeader
            title={unfilled.length ? 'Why it isn’t 100%' : 'Every position is filled'}
            subheader={unfilled.length ? `${pluralize(unfilled.length, 'position')} still unfilled` : 'Nothing is missing on this date.'}
          />
          <CardContent>
            {REASONS.map(({ status, label }) => (
              <InfoRow key={status} label={label} value={unfilled.filter((slot) => slot.status === status).length} />
            ))}
          </CardContent>
        </Card>
      </Grid>
      <Grid xs={12}>
        <Card>
          <CardHeader title="By unit and shift" sx={{ mb: { xs: 1.5, sm: 3 } }} />
          <UnitCoverageTable units={units} />
        </Card>
      </Grid>
    </Grid>
  );
}
