export const LANDING_SECTIONS = {
  WORKFLOW: { id: 'how-it-works', label: 'How it works' },
  FEATURES: { id: 'features', label: 'Features' },
  ROLES: { id: 'roles', label: 'Roles' },
  FAQS: { id: 'questions', label: 'Questions' },
};

/** The logo links to the page it is on, which alone wouldn't scroll. */
export const scrollToTop = () => {
  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: isReduced ? 'instant' : 'smooth' });
};
