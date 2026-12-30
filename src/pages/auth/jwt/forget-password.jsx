import { JwtForgetPasswordView } from 'src/sections/auth/jwt';

import { PageMeta } from 'src/components/page-meta';

export default function Page() {
  return (
    <>
      <PageMeta title="Forgot password" />
      <JwtForgetPasswordView />
    </>
  );
}
