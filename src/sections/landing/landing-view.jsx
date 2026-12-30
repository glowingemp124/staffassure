import { Hero } from './hero';
import { Faqs } from './faqs';
import { RoleList } from './roles';
import { Workflow } from './workflow';
import { Features } from './features';
import { SignInBand } from './sign-in-band';

export function LandingView() {
  return (
    <>
      <Hero />
      <Workflow />
      <Features />
      <RoleList />
      <Faqs />
      <SignInBand />
    </>
  );
}
