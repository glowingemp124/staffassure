import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

export function PageMeta({ title }) {
  return (
    <Helmet>
      <title>{`${title} | ${CONFIG.site.name}`}</title>
    </Helmet>
  );
}
