import { OnboardingView } from 'src/sections/facility-admin/onboarding';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Onboarding" />
      <OnboardingView />
    </>
  );
}
