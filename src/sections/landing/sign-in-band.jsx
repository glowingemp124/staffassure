import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { EntryButtons } from 'src/layouts/landing';

import { Reveal } from 'src/components/reveal';

export function SignInBand() {
  return (
    <Container component="section" maxWidth="lg" sx={{ pb: { xs: 5, sm: 8, md: 11 } }}>
      <Reveal>
        <Box
          sx={{
            gap: 3,
            display: 'flex',
            borderRadius: 3,
            p: { xs: 2.5, sm: 5 },
            bgcolor: 'background.neutral',
            alignItems: { md: 'center' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', md: 'row' },
          }}
        >
          <Typography variant="h3" component="h2" sx={{ lineHeight: 1.25, textWrap: 'balance' }}>
            Ready to check this week’s coverage?
          </Typography>
          <Box sx={{ gap: 1.5, display: 'flex', flexShrink: 0 }}>
            <EntryButtons size="large" />
          </Box>
        </Box>
      </Reveal>
    </Container>
  );
}
