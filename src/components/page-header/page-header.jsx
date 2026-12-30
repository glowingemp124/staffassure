import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { RefreshButton } from 'src/components/refresh-button';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export function PageHeader({ eyebrow, title, label, description, links = [], action, onRefresh, isRefreshing, sx }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 1.5, sm: 2 }}
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      justifyContent="space-between"
      sx={{ mb: { xs: 2, sm: 3, md: 4 }, ...sx }}
    >
      <Stack spacing={{ xs: 0.5, sm: 1 }} sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
            {eyebrow}
          </Typography>
        )}

        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h4" component="h1">
            {title}
          </Typography>
          {onRefresh && <RefreshButton onRefresh={onRefresh} isRefreshing={isRefreshing} />}
          {label}
        </Stack>

        {description && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {description}
          </Typography>
        )}

        {!!links.length && <CustomBreadcrumbs links={links} />}
      </Stack>

      {action && (
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          flexShrink={0}
          flexWrap="wrap"
          useFlexGap
          sx={{ width: { xs: 1, sm: 'auto' }, '& > *': { flexGrow: { xs: 1, sm: 0 } } }}
        >
          {action}
        </Stack>
      )}
    </Stack>
  );
}
