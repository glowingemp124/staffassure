import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';

import { handleApiError } from 'src/utils/errorHandler';

import { SHIFTS } from 'src/constants/facility';
import { STAFF_ROLES, WEEKDAY_OPTIONS, EMPLOYMENT_TYPES, STAFF_ROLE_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, DEFAULT_CONTRACTED_HOURS } from 'src/constants/workforce';
import { useGetUnitsQuery, useCreateStaffMemberMutation, useUpdateStaffMemberMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { StaffSchema, getStaffDefaults, StaffInviteSchema } from './staff-schema';

const FULL_WIDTH = { gridColumn: '1 / -1' };

const SHIFT_OPTIONS = SHIFTS.map((label, value) => ({ value, label }));

const SCHEDULED_ROLES = STAFF_ROLE_OPTIONS.filter(({ value }) => value !== STAFF_ROLES.OTHER)
  .map(({ label }) => label)
  .join(', ')
  .replace(/, ([^,]*)$/, ' or $1');

export function StaffFormDialog({ person, isInvite = false, onClose }) {
  const { data: units = [] } = useGetUnitsQuery();
  const [createStaff] = useCreateStaffMemberMutation();
  const [updateStaff] = useUpdateStaffMemberMutation();

  const methods = useForm({ resolver: zodResolver(isInvite || person?.isInvited ? StaffInviteSchema : StaffSchema), defaultValues: getStaffDefaults(person) });

  const [role, employmentType] = methods.watch(['role', 'employmentType']);
  const isOther = role === STAFF_ROLES.OTHER;

  const handleEmploymentChange = ({ target: { value } }) => {
    methods.setValue('employmentType', value, { shouldDirty: true });
    methods.setValue('contractedHours', DEFAULT_CONTRACTED_HOURS[value], { shouldDirty: true, shouldValidate: methods.formState.isSubmitted });
  };

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await (person ? updateStaff({ id: person._id, ...values }) : createStaff({ ...values, isInvite })).unwrap();
      toast.success(person ? 'Employee updated' : `${values.name} ${isInvite ? 'invited' : 'added'}`);
      onClose();
    } catch (error) {
      const [field, message] = Object.entries(error.data?.errors ?? {})[0] ?? [];
      if (field) methods.setError(field, { message }, { shouldFocus: true });
      else handleApiError(error);
    }
  });

  const createLabel = isInvite ? 'Send invitation' : 'Add employee';

  const renderOptions = (options) =>
    options.map(({ value, label }) => (
      <MenuItem key={value} value={value}>
        {label}
      </MenuItem>
    ));

  const renderSection = (title, children) => (
    <div>
      <Typography variant="subtitle2" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Box sx={{ gap: { xs: 2, sm: 2.5 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>{children}</Box>
    </div>
  );

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose} PaperProps={{ sx: { '& > form': { minHeight: 0, display: 'flex', flexDirection: 'column' } } }}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle>{person ? 'Edit employee' : createLabel}</DialogTitle>
        <DialogContent>
          <Stack spacing={3}>
            {renderSection(
              'Personal details',
              <>
                <Field.Text name="name" label="Full name" />
                <Field.Text name="email" label="Email" type="email" />
                <Field.Text name="employeeId" label="Employee ID" helperText={!person && 'Leave blank to create one automatically'} sx={isInvite ? FULL_WIDTH : undefined} />
                {!isInvite && <Field.Phone name="phone" label="Phone" />}
              </>
            )}
            {renderSection(
              'Qualification',
              <>
                <Field.Select name="role" label="Qualification" sx={isOther ? undefined : FULL_WIDTH}>
                  {renderOptions(STAFF_ROLE_OPTIONS)}
                </Field.Select>
                {isOther && <Field.Text name="customQualification" label="Enter qualification" autoFocus />}
                <Field.Text name="credentialNumber" label="Credential number" />
                <Field.DatePicker name="credentialExpiry" label="Credential expires" />
                {isOther && (
                  <Typography variant="caption" sx={{ ...FULL_WIDTH, color: "text.secondary" }}>
                    Shifts are only for {SCHEDULED_ROLES} staff, so this employee can’t be scheduled yet.
                  </Typography>
                )}
              </>
            )}
            {renderSection(
              'Work and availability',
              <>
                <Field.Select name="employmentType" label="Employment" onChange={handleEmploymentChange}>
                  {renderOptions(EMPLOYMENT_TYPE_OPTIONS)}
                </Field.Select>
                <Field.Text
                  name="contractedHours"
                  label="Weekly contracted hours"
                  type="number"
                  helperText={employmentType === EMPLOYMENT_TYPES.PRN && 'Optional for PRN'}
                  InputProps={{ endAdornment: <InputAdornment position="end">hours</InputAdornment> }}
                />
                <Field.Select name="homeUnitId" label="Home unit" sx={FULL_WIDTH}>
                  {renderOptions(units.map(({ id, name }) => ({ value: id, label: name })))}
                </Field.Select>
                <Field.ToggleGroup name="workingDays" label="Available working days" options={WEEKDAY_OPTIONS} sx={FULL_WIDTH} />
                <Field.ToggleGroup name="preferredShifts" label="Preferred shifts (optional)" options={SHIFT_OPTIONS} sx={FULL_WIDTH} />
                <Field.Switch name="canFloat" label="Can work in other units" />
                <Field.Switch name="inBackupPool" label="In the backup pool" />
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
            {person ? 'Save changes' : createLabel}
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
