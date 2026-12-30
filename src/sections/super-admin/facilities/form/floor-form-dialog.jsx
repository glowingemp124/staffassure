import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { CARE_TYPE_LABELS } from 'src/constants/facility';

import { Form, Field } from 'src/components/hook-form';

import { toFloor, createFloorSchema } from './facility-form-schema';

const COUNT_PROPS = { type: 'number', placeholder: '0', InputLabelProps: { shrink: true } };

export function FloorFormDialog({ floor, careType, floors, onSave, onClose }) {
  const resolver = useMemo(() => zodResolver(createFloorSchema(floors.filter((item) => item.id !== floor?.id))), [floor, floors]);

  const methods = useForm({
    resolver,
    defaultValues: { name: floor?.name ?? '', careType, medTechs: floor?.medTechs ?? 1, cnas: floor?.cnas ?? 1 },
  });

  const handleSubmit = (event) => {
    event.stopPropagation();
    methods.handleSubmit((values) => onSave(toFloor(values, floor?.id)))(event);
  };

  return (
    <Dialog fullWidth maxWidth="xs" open onClose={onClose}>
      <Form methods={methods} onSubmit={handleSubmit}>
        <DialogTitle>
          {floor ? 'Edit floor' : 'Add floor'} · {CARE_TYPE_LABELS[careType]}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={{ xs: 2, sm: 3 }} sx={{ pt: 1 }}>
            <Field.Text name="name" label="Floor name or number" placeholder="e.g. Floor 4 or Cedar Wing" autoFocus />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Field.Text name="medTechs" label="Med Techs per shift" {...COUNT_PROPS} />
              <Field.Text name="cnas" label="CNAs per shift" {...COUNT_PROPS} />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Save floor
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
