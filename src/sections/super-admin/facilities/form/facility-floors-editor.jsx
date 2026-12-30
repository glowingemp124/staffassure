import { useState } from 'react';
import { useWatch, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import FormHelperText from '@mui/material/FormHelperText';

import { useResponsive } from 'src/hooks/use-responsive';

import { pluralize, getFloorLabel, getUnitCareTypes, getFloorPositions, getPositionsPerShift } from 'src/utils/facility';

import { CARE_TYPE_LABELS } from 'src/constants/facility';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ListItemRow } from 'src/components/list-item-row';
import { TableHeadCustom } from 'src/components/table';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

import { FloorFormDialog } from './floor-form-dialog';

const COLUMNS = [
  { id: 'name', label: 'Floor' },
  { id: 'medTechs', label: 'Med Techs' },
  { id: 'cnas', label: 'CNAs' },
  { id: 'actions', label: '', width: 110 },
];

export function FacilityFloorsEditor() {
  const { control, setValue, clearErrors, formState } = useFormContext();
  const [careType, floors, staffing] = useWatch({ control, name: ['careType', 'floors', 'staffing'] });
  const isPhone = useResponsive('down', 'sm');
  const [editor, setEditor] = useState(null);
  const [floorToDelete, setFloorToDelete] = useState(null);

  const updateFloors = (nextFloors) => {
    setValue('floors', nextFloors, { shouldDirty: true });
    clearErrors('floors');
  };

  const handleSave = (floor) => {
    const exists = floors.some((item) => item.id === floor.id);
    updateFloors(exists ? floors.map((item) => (item.id === floor.id ? floor : item)) : [...floors, floor]);
    setEditor(null);
  };

  const handleDelete = () => {
    updateFloors(floors.filter((item) => item.id !== floorToDelete.id));
    setFloorToDelete(null);
  };

  const renderActions = (floor) => (
    <GenericTableRowActions
      actions={[
        { key: 'edit', icon: 'solar:pen-bold', tooltip: 'Edit floor', onClick: () => setEditor({ careType: floor.careType, floor }) },
        { key: 'delete', icon: 'solar:trash-bin-trash-bold', tooltip: 'Delete floor', color: 'error', onClick: () => setFloorToDelete(floor) },
      ]}
    />
  );

  const renderListItem = (floor) => (
    <ListItemRow key={floor.id} title={floor.name} description={`${pluralize(floor.medTechs, 'Med Tech')} · ${pluralize(floor.cnas, 'CNA')}`} actions={renderActions(floor)} />
  );

  const renderFloor = (floor) => (
    <TableRow key={floor.id}>
      <TableCell sx={{ typography: 'subtitle2' }}>{floor.name}</TableCell>
      <TableCell>{floor.medTechs}</TableCell>
      <TableCell>{floor.cnas}</TableCell>
      <TableCell>{renderActions(floor)}</TableCell>
    </TableRow>
  );

  const renderUnit = (unitType) => {
    const unitFloors = floors.filter((floor) => floor.careType === unitType);
    const positions = unitFloors.reduce((sum, floor) => sum + getFloorPositions(floor), 0);

    return (
      <Card key={unitType} variant="outlined">
        <CardHeader
          title={CARE_TYPE_LABELS[unitType]}
          subheader={`${pluralize(unitFloors.length, 'floor')} · ${pluralize(positions, 'position')} per shift`}
          action={
            <Button size="small" variant="soft" color="primary" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => setEditor({ careType: unitType })}>
              Add floor
            </Button>
          }
          sx={{ mb: 2 }}
        />
        {!!unitFloors.length && isPhone && (
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', borderTop: '1px dashed', borderColor: 'divider' }}>
            {unitFloors.map(renderListItem)}
          </Box>
        )}
        {!!unitFloors.length && !isPhone && (
          <Table size="small">
            <TableHeadCustom headLabel={COLUMNS} />
            <TableBody>{unitFloors.map(renderFloor)}</TableBody>
          </Table>
        )}
      </Card>
    );
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1">Units &amp; floors</Typography>
        <Label>{`${getPositionsPerShift({ careType, floors, staffing })} positions per shift`}</Label>
      </Stack>

      {getUnitCareTypes(careType).map(renderUnit)}

      {formState.errors.floors && <FormHelperText error>{formState.errors.floors.message ?? formState.errors.floors.root?.message}</FormHelperText>}

      {editor && <FloorFormDialog {...editor} floors={floors} onSave={handleSave} onClose={() => setEditor(null)} />}

      <ConfirmDialog
        open={!!floorToDelete}
        onClose={() => setFloorToDelete(null)}
        title="Delete floor?"
        content={floorToDelete && `${getFloorLabel(floorToDelete)} will be removed from this setup.`}
        action={
          <Button variant="contained" color="error" onClick={handleDelete}>
            Delete
          </Button>
        }
      />
    </Stack>
  );
}
