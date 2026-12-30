import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { AnimateNumber } from 'src/components/animate';

import { IconTile } from 'src/components/icon-tile';
import { Sparkline } from './sparkline';

export function KpiCard({ title, icon, value, format, change, values, isLoading }) {
  if (isLoading) return <Skeleton variant="rounded" sx={{ height: { xs: 64, sm: 168 }, borderRadius: 2 }} />;

  return (
    <Card
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        height: 1,
        minHeight: { sm: 136, md: 168 },
        display: { xs: 'grid', sm: 'flex' },
        alignItems: { xs: 'center', sm: 'stretch' },
        columnGap: { xs: 1, sm: 0 },
        flexDirection: 'column',
        justifyContent: 'space-between',
        gridTemplateAreas: '"icon title chart change" "icon value chart change"',
        gridTemplateColumns: 'auto minmax(0, 1fr) 56px minmax(56px, auto)',
      }}
    >
      <Box sx={{ gap: 1.5, alignItems: 'center', display: { xs: 'contents', sm: 'flex' } }}>
        <IconTile icon={icon} sx={{ gridArea: 'icon', display: { xs: 'grid', lg: 'none' }, '@media (min-width: 1400px)': { display: 'grid' } }} />
        <Typography variant="subtitle2" noWrap sx={{ flexGrow: 1, gridArea: 'title', color: 'text.secondary' }}>
          {title}
        </Typography>
        <Box sx={{ gridArea: 'change', textAlign: 'right', display: { xs: 'block', sm: 'contents' } }}>{change}</Box>
      </Box>

      <Box sx={{ gap: 2, alignItems: 'flex-end', justifyContent: 'space-between', display: { xs: 'contents', sm: 'flex' } }}>
        <Typography variant="h3" component="p" sx={{ gridArea: 'value', lineHeight: { xs: 1.2, sm: 1.5 } }}>
          {value === null ? '—' : <AnimateNumber value={value} format={format} />}
        </Typography>
        <Sparkline values={values} sx={{ gridArea: 'chart', mb: { sm: 0.5 }, width: { xs: 1, sm: '45%' }, height: { xs: 32, sm: 40 }, maxWidth: 120 }} />
      </Box>
    </Card>
  );
}
