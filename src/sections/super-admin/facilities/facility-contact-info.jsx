import { formatPhone } from 'src/utils/phone';

import { CARE_TYPE_LABELS } from 'src/constants/facility';

import { InfoRow } from 'src/components/info-row';

export function FacilityContactInfo({ facility }) {
  return (
    <div>
      <InfoRow label="Care type" value={CARE_TYPE_LABELS[facility.careType]} />
      <InfoRow label="Address" value={facility.address} />
      <InfoRow label="Phone" value={formatPhone(facility.phone)} />
      <InfoRow label="Office email" value={facility.email} />
    </div>
  );
}
