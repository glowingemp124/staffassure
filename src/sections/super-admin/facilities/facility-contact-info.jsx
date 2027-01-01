import Link from '@mui/material/Link';

import { formatPhone } from 'src/utils/phone';
import { getDirectionsUrl } from 'src/utils/facility';

import { CARE_TYPE_LABELS } from 'src/constants/facility';

import { InfoRow } from 'src/components/info-row';
import { LocationMap } from 'src/components/location-map';

export function FacilityContactInfo({ facility }) {
  return (
    <div>
      <InfoRow label="Care type" value={CARE_TYPE_LABELS[facility.careType]} />
      <InfoRow label="Address" value={facility.address} />
      <InfoRow label="Phone" value={formatPhone(facility.phone)} />
      <InfoRow label="Office email" value={facility.email} />
      <InfoRow
        label="Location"
        value={
          <Link href={getDirectionsUrl(facility.address)} target="_blank" rel="noopener noreferrer" color="inherit" underline="always">
            Open in Google Maps
          </Link>
        }
      />
      <LocationMap location={facility.location} sx={{ mt: 1, height: { xs: 160, sm: 200 } }} />
    </div>
  );
}
