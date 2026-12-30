import { lazy, Suspense } from 'react';

import { SplashScreen } from 'src/components/loading-screen';

const LandingPage = lazy(() => import('src/pages/landing'));

export const landingRoutes = [
  {
    path: '/',
    element: (
      <Suspense fallback={<SplashScreen />}>
        <LandingPage />
      </Suspense>
    ),
  },
];
