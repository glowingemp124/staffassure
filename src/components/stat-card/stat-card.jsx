import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';

import { varAlpha } from 'src/theme/styles';

import { Iconify } from 'src/components/iconify';

export function StatCard({ title, value, icon, color = 'primary', isLoading, onClick }) {
  const content = (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        gap: { xs: 1, sm: 2 },
        height: 1,
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'center' },
        flexDirection: { xs: 'row-reverse', sm: 'row' },
        justifyContent: { xs: 'space-between', sm: 'flex-start' },
      }}
    >
      <Box
        sx={{
          flexShrink: 0,
          display: 'grid',
          borderRadius: { xs: 1, sm: 1.5 },
          placeItems: 'center',
          width: { xs: 32, sm: 48 },
          height: { xs: 32, sm: 48 },
          color: `${color}.main`,
          bgcolor: (theme) => varAlpha(theme.vars.palette[color].mainChannel, 0.12),
          '& svg': { width: { xs: 18, sm: 24 }, height: { xs: 18, sm: 24 } },
        }}
      >
        <Iconify icon={icon} width={24} />
      </Box>

      <Box sx={{ minWidth: 0, display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'column' } }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: { xs: 12, sm: 14 }, lineHeight: { xs: 1.35, sm: 22 / 14 } }}>
          {title}
        </Typography>
        <Typography variant="h4" component="p">
          {isLoading ? <Skeleton width={56} /> : value}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Card>
      {onClick ? (
        <CardActionArea onClick={onClick} sx={{ height: 1 }}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
}
