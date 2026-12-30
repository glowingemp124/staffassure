import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import LoadingButton from '@mui/lab/LoadingButton';

import { getErrorMessage } from 'src/utils/get-error-msg';

import { Form } from 'src/components/hook-form';

export function AuthForm({ schema, defaultValues, submitLabel, onSubmit, children }) {
  const [errorMessage, setErrorMessage] = useState('');
  const methods = useForm({ resolver: zodResolver(schema), defaultValues });

  const handleSubmit = methods.handleSubmit(async (values) => {
    setErrorMessage('');

    try {
      await onSubmit(values);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  });

  return (
    <Form methods={methods} onSubmit={handleSubmit}>
      <Stack spacing={{ xs: 2, sm: 3 }}>
        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
        {children}
        <LoadingButton fullWidth color="primary" size="large" type="submit" variant="contained" loading={methods.formState.isSubmitting}>
          {submitLabel}
        </LoadingButton>
      </Stack>
    </Form>
  );
}
