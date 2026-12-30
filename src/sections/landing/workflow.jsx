import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { stylesMode } from 'src/theme/styles';
import { LANDING_SECTIONS } from 'src/layouts/landing/sections';

import { Reveal } from 'src/components/reveal';

import { LandingSection } from './landing-section';

const STEPS = [
  { title: 'Set up the facility', description: 'Add its floors, shifts and how many people each one needs. That becomes the staffing plan.' },
  { title: 'Invite the team', description: 'The Facility Admin gets an email invitation, then adds employees with their qualifications and credentials.' },
  { title: 'Fill the gaps', description: 'Open positions and call-outs stand out on the schedule, with the people who can take each one.' },
  { title: 'Publish the week', description: 'Work in drafts until it looks right, then publish every change together.' },
];

export function Workflow() {
  return (
    <LandingSection id={LANDING_SECTIONS.WORKFLOW.id} title="From an empty roster to a published week">
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', columnGap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, rowGap: { xs: 0, sm: 5 } }}>
        {STEPS.map(({ title, description }, index) => (
          <Box key={title} component="li" sx={{ display: 'grid' }}>
            <Reveal order={index}>
              <Box
                sx={{
                  display: 'grid',
                  columnGap: 2,
                  py: { xs: 2, sm: 0 },
                  pt: { sm: 2.5 },
                  borderTop: { xs: '1px solid', sm: '2px solid' },
                  borderColor: { xs: 'divider', sm: 'primary.main' },
                  gridTemplateColumns: { xs: '28px 1fr', sm: '1fr' },
                  alignContent: 'start',
                }}
              >
                <Typography aria-hidden variant="h3" component="span" sx={{ lineHeight: 1.2, color: 'primary.main', [stylesMode.dark]: { color: 'primary.light' }, gridRow: { xs: '1 / 3', sm: 'auto' } }}>
                  {index + 1}
                </Typography>
                <Typography variant="h6" component="h3" sx={{ mt: { sm: 1.5 } }}>
                  {title}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
                  {description}
                </Typography>
              </Box>
            </Reveal>
          </Box>
        ))}
      </Box>
    </LandingSection>
  );
}
