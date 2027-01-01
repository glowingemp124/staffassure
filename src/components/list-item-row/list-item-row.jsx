import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { getRowClickProps } from 'src/components/generic-table/row-click';

/** Phone counterpart of a table row: title and status on top, details below, actions at the end. `onOpen` makes the whole row clickable. */
export function ListItemRow({ title, href, label, description, meta, actions, onOpen, children }) {
  return (
    <Box component="li" {...getRowClickProps(onOpen)} sx={{ cursor: onOpen && 'pointer', px: 2, py: 1.5, borderBottom: '1px dashed', borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {href ? (
            <Link component={RouterLink} href={href} color="inherit" variant="subtitle2" noWrap sx={{ display: 'block' }}>
              {title}
            </Link>
          ) : (
            <Typography variant="subtitle2" noWrap>
              {title}
            </Typography>
          )}
        </Box>
        {label}
      </Stack>

      <Stack direction="row" alignItems="flex-end" spacing={1}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {description && (
            <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
              {description}
            </Typography>
          )}
          {children}
          {meta && (
            <Typography variant="caption" component="p" sx={{ mt: 0.25, color: 'text.secondary' }}>
              {meta}
            </Typography>
          )}
        </Box>
        {actions && <Box sx={{ mr: -1, mb: -0.75, flexShrink: 0 }}>{actions}</Box>}
      </Stack>
    </Box>
  );
}
