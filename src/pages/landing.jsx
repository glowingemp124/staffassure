import { APP } from 'src/constants/app';
import { LandingLayout } from 'src/layouts/landing';
import { LandingView } from 'src/sections/landing';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <LandingLayout>
      <PageMeta title="Staff scheduling for senior living" description={APP.DESCRIPTION} />
      <LandingView />
    </LandingLayout>
  );
}
