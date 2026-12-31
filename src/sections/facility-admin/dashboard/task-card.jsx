import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { RouterLink } from 'src/routes/components';

import { EmptyContent } from 'src/components/empty-content';

/** A short list of items to act on. Each item is `{ id, avatar, title, description, label, onClick }`. */
export function TaskCard({ title, subheader, href, linkLabel = 'View all', items = [], emptyTitle, isLoading }) {
  return (
    <Card>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          <Button component={RouterLink} href={href} size="small">
            {linkLabel}
          </Button>
        }
      />
      <Box sx={{ p: { xs: 0.75, sm: 1.5 } }}>
        {isLoading && <Skeleton variant="rounded" height={280} />}
        {!isLoading && !items.length && <EmptyContent title={emptyTitle} sx={{ py: 6 }} />}
        {items.map(({ id, avatar, title: itemTitle, description, label, onClick }) => (
          <ListItemButton key={id} onClick={onClick} sx={{ p: { xs: 1, sm: 1.25 }, gap: { xs: 1.5, sm: 2 }, borderRadius: 1.5 }}>
            {avatar}
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap>
                {itemTitle}
              </Typography>
              <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
                {description}
              </Typography>
            </Box>
            {label && <Box sx={{ flexShrink: 0 }}>{label}</Box>}
          </ListItemButton>
        ))}
      </Box>
    </Card>
  );
}
