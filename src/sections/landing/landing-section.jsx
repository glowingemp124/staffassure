import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { Reveal } from 'src/components/reveal';

export function LandingSection({ id, title, description, children, sx }) {
  return (
    <Box component="section" id={id} aria-labelledby={`${id}-title`} sx={{ py: { xs: 5, sm: 8, md: 11 }, scrollMarginTop: { xs: 48, sm: 56 }, ...sx }}>
      <Container maxWidth="lg">
        <Reveal sx={{ mb: { xs: 3, sm: 5, md: 6 } }}>
          <Typography id={`${id}-title`} variant="h2" sx={{ maxWidth: 680, lineHeight: 1.15, letterSpacing: '-0.02em', textWrap: 'balance' }}>
            {title}
          </Typography>
          {description && <Typography sx={{ mt: 1.5, maxWidth: 560, color: 'text.secondary' }}>{description}</Typography>}
        </Reveal>
        {children}
      </Container>
    </Box>
  );
}
