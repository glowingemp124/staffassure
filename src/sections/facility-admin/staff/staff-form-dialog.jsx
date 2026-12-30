import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { handleApiError } from 'src/utils/errorHandler';

import { STAFF_ROLE_OPTIONS, EMPLOYMENT_TYPE_OPTIONS } from 'src/constants/workforce';
import { useGetUnitsQuery, useCreateStaffMemberMutation, useUpdateStaffMemberMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { StaffSchema, getStaffDefaults, StaffInviteSchema } from './staff-schema';

export function StaffFormDialog({ person, isInvite = false, onClose }) {
  const { data: units = [] } = useGetUnitsQuery();
  const [createStaff] = useCreateStaffMemberMutation();
  const [updateStaff] = useUpdateStaffMemberMutation();

  const methods = useForm({ resolver: zodResolver(isInvite || person?.isInvited ? StaffInviteSchema : StaffSchema), defaultValues: getStaffDefaults(person) });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await (person ? updateStaff({ id: person._id, ...values }) : createStaff({ ...values, isInvite })).unwrap();
      toast.success(person ? 'Employee updated' : `${values.name} ${isInvite ? 'invited' : 'added'}`);
      onClose();
    } catch (error) {
      const emailError = error.data?.errors?.email;
      if (emailError) methods.setError('email', { message: emailError });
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

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle>{person ? 'Edit employee' : createLabel}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, gap: { xs: 2, sm: 2.5 }, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
            <Field.Text name="name" label="Full name" />
            <Field.Text name="email" label="Email" type="email" />
            {!isInvite && <Field.Phone name="phone" label="Phone" />}
            <Field.Select name="role" label="Qualification">
              {renderOptions(STAFF_ROLE_OPTIONS)}
            </Field.Select>
            <Field.Select name="employmentType" label="Employment">
              {renderOptions(EMPLOYMENT_TYPE_OPTIONS)}
            </Field.Select>
            <Field.Select name="homeUnitId" label="Home unit">
              {renderOptions(units.map(({ id, name }) => ({ value: id, label: name })))}
            </Field.Select>
            <Field.DatePicker name="credentialExpiry" label="Credential expires" />
            <Field.Switch name="canFloat" label="Can work in other units" slotProps={{ wrap: { alignSelf: 'center' } }} />
            <Field.Switch name="inBackupPool" label="In the backup pool" slotProps={{ wrap: { alignSelf: 'center' } }} />
          </Box>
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
