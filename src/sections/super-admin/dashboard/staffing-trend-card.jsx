import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { fPercent } from 'src/utils/format-number';

import { ChartCard } from 'src/components/chart-card';
import { SegmentedControl } from 'src/components/segmented-control';

import { TrendPlot } from './trend-plot';
import { getFillRate, getCountTicks, getBucketLabel, getBucketTitle, getPercentTicks } from './utils';

const VIEWS = [
  { value: 'gaps', label: 'Gaps' },
  { value: 'coverage', label: 'Coverage' },
];

const COLUMNS = [
  { id: 'period', label: 'Period' },
  { id: 'rate', label: 'Coverage' },
  { id: 'open', label: 'Unfilled' },
  { id: 'callOuts', label: 'Call-outs' },
];

const formatRate = (rate) => (rate === null ? '—' : fPercent(rate));

const hatch = (theme) =>
  `repeating-linear-gradient(135deg, color-mix(in srgb, ${theme.vars.palette.primary.main} 55%, transparent) 0 1.5px, color-mix(in srgb, ${theme.vars.palette.primary.main} 16%, transparent) 1.5px 5px)`;

function LegendItem({ label, sx }) {
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Box sx={{ width: 14, height: 14, borderRadius: 0.5, ...sx }} />
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
    </Stack>
  );
}

export function StaffingTrendCard({ report, periodLabel, isLoading }) {
  const [view, setView] = useState('gaps');
  const { trend = [], interval, totals } = report ?? {};

  const isGaps = view === 'gaps';
  const average = totals ? getFillRate(totals) : null;
  const toughest = trend.reduce((worst, bucket) => (bucket.open > (worst?.open ?? 0) ? bucket : worst), null);

  const renderFigure = (label, value, change) => (
    <div>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="h4" component="p">
          {value}
        </Typography>
        {change}
      </Stack>
    </div>
  );

  const renderTooltip = (bucket) => [
    ['Unfilled', bucket.open],
    ['Call-outs', bucket.callOuts],
    ['Coverage', formatRate(getFillRate(bucket))],
  ];

  const plot = isGaps
    ? { type: 'bars', label: 'Unfilled positions', ticks: getCountTicks(trend.map(({ open }) => open)), getValue: ({ open }) => open, formatTick: String }
    : { type: 'line', label: 'Staffing coverage', ticks: getPercentTicks(trend.map(getFillRate)), getValue: getFillRate, formatTick: (tick) => `${tick}%`, reference: average };

  return (
    <ChartCard
      title="Staffing trend"
      subheader={isGaps ? `Positions left unfilled per ${interval ?? 'day'}, ${periodLabel}` : `Share of positions filled per ${interval ?? 'day'}, ${periodLabel}`}
      columns={COLUMNS}
      rows={trend.map((bucket) => ({
        id: bucket.start,
        period: getBucketTitle(bucket, interval),
        rate: formatRate(getFillRate(bucket)),
        open: bucket.open,
        callOuts: bucket.callOuts,
      }))}
      height={380}
      isLoading={isLoading}
      action={<SegmentedControl label="Chart measure" options={VIEWS} value={view} onChange={setView} />}
    >
      {totals && (
        <>
          <Stack direction="row" flexWrap="wrap" useFlexGap sx={{ mb: 2, rowGap: 2, columnGap: { xs: 3, sm: 5 } }}>
            {renderFigure(`Average unfilled per ${interval}`, (totals.open / trend.length).toFixed(1))}
            {toughest && renderFigure(`Toughest ${interval}`, getBucketLabel(toughest, interval))}
          </Stack>

          <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
            {isGaps ? (
              <>
                <LegendItem label="Unfilled" sx={{ backgroundImage: hatch }} />
                <LegendItem label="Caused by call-outs" sx={{ bgcolor: 'primary.main' }} />
              </>
            ) : (
              <LegendItem label={`Average ${formatRate(average)}`} sx={{ height: 0, borderRadius: 0, borderTop: '1.5px dashed', borderColor: 'text.secondary' }} />
            )}
          </Stack>

          <TrendPlot key={`${view}-${report.start}`} trend={trend} interval={interval} renderTooltip={renderTooltip} {...plot} />
        </>
      )}
    </ChartCard>
  );
}
