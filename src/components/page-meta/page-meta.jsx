import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

export function PageMeta({ title, description }) {
  return (
    <Helmet>
      <title>{`${title} | ${CONFIG.site.name}`}</title>
      {description && <meta name="description" content={description} />}
    </Helmet>
  );
}
