import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { pluralize, getFloorLabel, getShiftWindows, getSupportedFloors, getPositionsPerShift, describeFloorStaffing } from 'src/utils/facility';

import { InfoRow } from 'src/components/info-row';

const toYesNo = (value) => (value ? 'Yes' : 'No');

export function FacilityStaffingSummary({ facility }) {
  const { staffing } = facility;

  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <div>
        <Typography variant="subtitle1">Coverage per shift</Typography>
        {getSupportedFloors(facility).map((floor) => (
          <InfoRow key={floor.id} label={getFloorLabel(floor)} value={describeFloorStaffing(floor)} />
        ))}
        <InfoRow label="Facility-wide" value={pluralize(staffing.chargeNursesPerShift, 'charge nurse')} />
        <InfoRow label="Total positions" value={getPositionsPerShift(facility)} />
      </div>

      <div>
        <Typography variant="subtitle1">Shifts &amp; hours</Typography>
        {getShiftWindows(staffing).map(({ name, label, hours }) => (
          <InfoRow key={name} label={name} value={`${label} · ${hours}h`} />
        ))}
        <InfoRow label="Pay period" value={`${staffing.payPeriodDays} days`} />
        <InfoRow label="Workweek" value="Sunday – Saturday" />
        <InfoRow label="Overtime" value={`Over ${staffing.overtimeThreshold}h per week`} />
        <InfoRow label="PTO counts toward weekly limit" value={toYesNo(staffing.ptoCountsTowardLimit)} />
        <InfoRow label="PRN staff eligible for PTO" value={toYesNo(staffing.prnEligibleForPto)} />
      </div>
    </Stack>
  );
}
