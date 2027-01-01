import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { IconTile } from 'src/components/icon-tile';
import { AnimateNumber } from 'src/components/animate';

import { ChangeText } from './change-text';

/** A figure explained in words: what it means, and how it compares with the previous period. */
export function KpiCard({ title, icon, value, format, summary, change, isLoading }) {
  if (isLoading) return <Skeleton variant="rounded" sx={{ height: { xs: 116, sm: 186 }, borderRadius: 2 }} />;

  return (
    <Card
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        height: 1,
        display: 'grid',
        rowGap: { xs: 1, sm: 1.5 },
        columnGap: 1.5,
        alignItems: 'center',
        alignContent: 'space-between',
        gridTemplateAreas: { xs: '"icon title value" "details details details"', sm: '"icon title" "value value" "details details"' },
        gridTemplateColumns: { xs: 'auto minmax(0, 1fr) auto', sm: 'auto minmax(0, 1fr)' },
      }}
    >
      <IconTile icon={icon} sx={{ gridArea: 'icon' }} />
      <Typography variant="subtitle2" noWrap sx={{ gridArea: 'title', color: 'text.secondary' }}>
        {title}
      </Typography>
      <Typography variant="h3" component="p" sx={{ gridArea: 'value', lineHeight: 1.2 }}>
        {value === null ? '—' : <AnimateNumber value={value} format={format} />}
      </Typography>
      <Box sx={{ gridArea: 'details' }}>
        <Typography variant="subtitle2" sx={{ mb: { xs: 0.25, sm: 0.5 } }}>
          {summary}
        </Typography>
        {change && <ChangeText {...change} />}
      </Box>
    </Card>
  );
}
