import Box from '@mui/material/Box';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';

import { LANDING_SECTIONS } from 'src/layouts/landing/sections';

import { Iconify } from 'src/components/iconify';

import { LandingSection } from './landing-section';

const FAQS = [
  { question: 'How do I get an account?', answer: 'Accounts are by invitation. We set up your facility and email an invitation to each person on its team.' },
  { question: 'What happens when someone calls out?', answer: 'Record the call-out and the position opens straight away. You can then choose from the people who are qualified and free to cover it.' },
  { question: 'Does it work on a phone?', answer: 'Yes. Every screen has a phone layout, so you can check the schedule or fill a shift from the floor.' },
  { question: 'I forgot my password. What now?', answer: 'Choose “Forgot password?” on your sign-in page and enter the verification code to set a new one.' },
];

export function Faqs() {
  return (
    <LandingSection id={LANDING_SECTIONS.FAQS.id} title="Common questions" sx={{ pt: { xs: 0, sm: 0, md: 0 } }}>
      <Box sx={{ maxWidth: 820 }}>
        {FAQS.map(({ question, answer }) => (
          <Accordion key={question} disableGutters sx={{ borderBottom: '1px solid', borderColor: 'divider', '&.Mui-expanded': { boxShadow: 'none', borderRadius: 0 } }}>
            <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />} sx={{ px: 0, minHeight: { xs: 52, sm: 64 } }}>
              <Typography variant="subtitle1" component="h3">
                {question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 0, pt: 0, pb: 2.5 }}>
              <Typography sx={{ maxWidth: 640, color: 'text.secondary' }}>{answer}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </LandingSection>
  );
}
