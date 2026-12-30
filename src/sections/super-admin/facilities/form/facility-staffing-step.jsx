import { useWatch, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';

import { formatHour } from 'src/utils/facility';

import { PAY_PERIOD_OPTIONS, CHARGE_NURSE_OPTIONS } from 'src/constants/facility';

import { Field } from 'src/components/hook-form';

import { FacilityFloorsEditor } from './facility-floors-editor';
import { FacilityStaffingSummary } from '../facility-staffing-summary';

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const renderOptions = (values, getLabel = (value) => value) =>
  values.map((value) => (
    <MenuItem key={value} value={value}>
      {getLabel(value)}
    </MenuItem>
  ));

export function FacilityStaffingStep({ isLocked }) {
  const { control } = useFormContext();
  const [careType, floors, staffing] = useWatch({ control, name: ['careType', 'floors', 'staffing'] });

  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <Box sx={{ rowGap: { xs: 2, sm: 3 }, columnGap: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <Field.Select name="staffing.chargeNursesPerShift" label="Charge nurses per shift" disabled={isLocked}>
          {renderOptions(CHARGE_NURSE_OPTIONS)}
        </Field.Select>
        <Field.Select name="staffing.dayShiftStart" label="Day shift starts" disabled={isLocked}>
          {renderOptions(HOURS, formatHour)}
        </Field.Select>
        <Field.Select name="staffing.payPeriodDays" label="Pay period" disabled={isLocked}>
          {renderOptions(PAY_PERIOD_OPTIONS, (days) => `${days} days`)}
        </Field.Select>
        <Field.Text name="staffing.overtimeThreshold" label="Weekly overtime threshold (hours)" type="number" disabled={isLocked} />
        <Field.Switch name="staffing.ptoCountsTowardLimit" label="PTO counts toward weekly limit" />
        <Field.Switch name="staffing.prnEligibleForPto" label="PRN staff eligible for PTO" />
      </Box>

      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        Each day has three consecutive shifts. The workweek starts on Sunday.
      </Typography>

      {isLocked ? <FacilityStaffingSummary facility={{ careType, floors, staffing }} /> : <FacilityFloorsEditor />}
    </Stack>
  );
}
