import { useState } from 'react';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { getUnitCareTypes } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';

import { CARE_TYPE_LABELS } from 'src/constants/facility';
import { useSaveFloorMutation, useGetFacilitySettingsQuery } from 'src/store/api/facility-admin-api';

import { FloorFormDialog } from 'src/sections/super-admin/facilities/form/floor-form-dialog';

import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';

const NOTE = 'New positions will be open in both pay periods. Existing assignments stay in place.';

/** Adds or edits a floor. Without a `careType`, the person chooses one. */
export function FloorDialog({ floor, careType, onClose }) {
  const [added, setAdded] = useState(null);
  const { data } = useGetFacilitySettingsQuery();
  const [saveFloor] = useSaveFloorMutation();

  const handleSave = async (values) => {
    try {
      const saved = await saveFloor({ ...values, id: floor?.id }).unwrap();
      if (floor) {
        toast.success('Floor updated');
        onClose();
      } else {
        setAdded(saved);
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  if (added) {
    return (
      <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
        <DialogTitle sx={{ pb: 1 }}>{added.name} added</DialogTitle>
        <DialogContent>
          <InfoRow label="Care type" value={CARE_TYPE_LABELS[added.careType]} />
          <InfoRow label="Med Techs per shift" value={added.medTechs} />
          <InfoRow label="CNAs per shift" value={added.cnas} />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Done
          </Button>
          <Button component={RouterLink} href={`${paths.facilityAdmin.schedule}?unit=${added.id}`} variant="contained" color="primary" onClick={onClose}>
            View on schedule
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  if (!data) return null;

  const { floors, careType: facilityCareType } = data.facility;
  return <FloorFormDialog floor={floor} careType={careType} careTypes={getUnitCareTypes(facilityCareType)} note={NOTE} floors={floors} onSave={handleSave} onClose={onClose} />;
}
