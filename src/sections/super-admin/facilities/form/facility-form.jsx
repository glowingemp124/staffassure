import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Card from '@mui/material/Card';
import Step from '@mui/material/Step';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Stepper from '@mui/material/Stepper';
import StepLabel from '@mui/material/StepLabel';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { handleApiError } from 'src/utils/errorHandler';

import { useCreateFacilityMutation, useUpdateFacilityMutation } from 'src/store/api/super-admin-api';

import { toast } from 'src/components/snackbar';
import { Form } from 'src/components/hook-form';

import { FacilityReviewStep } from './facility-review-step';
import { FacilityDetailsStep } from './facility-details-step';
import { FacilityStaffingStep } from './facility-staffing-step';
import { FacilityAccountsStep } from './facility-accounts-step';
import { DetailsSchema, AccountsSchema, StaffingSchema, toFacilityPayload, getFacilityDefaults } from './facility-form-schema';

const STEPS = [
  { key: 'details', label: 'Facility details', component: FacilityDetailsStep, resolver: zodResolver(DetailsSchema) },
  { key: 'staffing', label: 'Staffing & shifts', component: FacilityStaffingStep, resolver: zodResolver(StaffingSchema) },
  { key: 'accounts', label: 'Assign accounts', component: FacilityAccountsStep, resolver: zodResolver(AccountsSchema) },
  { key: 'review', label: 'Review', component: FacilityReviewStep },
];

const LAST_STEP = STEPS.length - 1;

const LOCKED_STEPS = ['details', 'staffing'];

export function FacilityForm({ facility, initialStep }) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(() =>
    Math.max(
      0,
      STEPS.findIndex((step) => step.key === initialStep)
    )
  );
  const [createFacility] = useCreateFacilityMutation();
  const [updateFacility] = useUpdateFacilityMutation();

  const { key, resolver, component: StepContent } = STEPS[activeStep];

  const methods = useForm({ resolver, defaultValues: getFacilityDefaults(facility) });
  const { getValues, setError, handleSubmit, formState } = methods;

  const isLocked = !!facility?.staffCount;
  const submitLabel = facility ? 'Save changes' : 'Create facility';
  const cancelPath = facility ? paths.superAdmin.facilities.details(facility._id) : paths.superAdmin.facilities.root;

  const saveFacility = async () => {
    const payload = toFacilityPayload(getValues());

    try {
      const saved = await (facility ? updateFacility({ id: facility._id, ...payload }) : createFacility(payload)).unwrap();
      toast.success(facility ? 'Facility updated' : 'Facility created and invitations sent');
      router.push(paths.superAdmin.facilities.details(saved._id));
    } catch (error) {
      handleApiError(error);

      if (error.data?.errors?.name) {
        setActiveStep(0);
        setError('name', { message: error.data.errors.name });
      }
    }
  };

  const onSubmit = handleSubmit(async () => {
    if (activeStep === LAST_STEP) {
      await saveFacility();
    } else {
      setActiveStep(activeStep + 1);
    }
  });

  return (
    <Stack spacing={{ xs: 2, sm: 4 }} sx={{ width: 1, maxWidth: 960 }}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {STEPS.map((step) => (
          <Step key={step.key}>
            <StepLabel>{step.label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Form methods={methods} onSubmit={onSubmit}>
        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          {isLocked && LOCKED_STEPS.includes(key) && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              Care type, shifts and floors are locked because this facility already has staff.
            </Alert>
          )}

          <StepContent isLocked={isLocked} />

          <Stack direction="row" spacing={{ xs: 1, sm: 1.5 }} justifyContent="flex-end" sx={{ mt: { xs: 3, sm: 4 } }}>
            <Button component={RouterLink} href={cancelPath} color="inherit" sx={{ mr: 'auto' }}>
              Cancel
            </Button>
            {activeStep > 0 && (
              <Button variant="outlined" color="inherit" disabled={formState.isSubmitting} onClick={() => setActiveStep(activeStep - 1)}>
                Back
              </Button>
            )}
            <LoadingButton type="submit" variant="contained" color="primary" loading={formState.isSubmitting} sx={{ whiteSpace: 'nowrap' }}>
              {activeStep === LAST_STEP ? submitLabel : 'Continue'}
            </LoadingButton>
          </Stack>
        </Card>
      </Form>
    </Stack>
  );
}
