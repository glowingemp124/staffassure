import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useResponsive } from 'src/hooks/use-responsive';

import { handleApiError } from 'src/utils/errorHandler';
import { pluralize, getFloorLabel, getUnitCareTypes, getFloorPositions, describeFloorStaffing, getPositionsPerShift } from 'src/utils/facility';

import { varAlpha } from 'src/theme/styles';
import { useDeleteFloorMutation } from 'src/store/api/facility-admin-api';
import { UNIT_PREFIXES, CARE_TYPE_LABELS } from 'src/constants/facility';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { TableHeadCustom } from 'src/components/table';
import { ListItemRow } from 'src/components/list-item-row';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

import { FloorDialog } from '../components';

const COLUMNS = [
  { id: 'name', label: 'Floor' },
  { id: 'medTechs', label: 'Med Techs' },
  { id: 'cnas', label: 'CNAs' },
  { id: 'actions', label: 'Actions', width: 150 },
];

export function UnitFloors({ facility }) {
  const router = useRouter();
  const isPhone = useResponsive('down', 'sm');
  const [closedUnits, setClosedUnits] = useState([]);
  const [editor, setEditor] = useState(null);
  const [floorToDelete, setFloorToDelete] = useState(null);
  const [deleteFloor, { isLoading }] = useDeleteFloorMutation();

  const toggleUnit = (unitType) => setClosedUnits(closedUnits.includes(unitType) ? closedUnits.filter((type) => type !== unitType) : [...closedUnits, unitType]);

  const handleDelete = async () => {
    try {
      await deleteFloor(floorToDelete.id).unwrap();
      toast.success('Floor deleted');
      setFloorToDelete(null);
    } catch (error) {
      handleApiError(error);
    }
  };

  const renderFloor = (floor) => {
    const actions = (
      <GenericTableRowActions
        actions={[
          { key: 'view', icon: 'solar:calendar-bold', tooltip: 'View shifts', onClick: () => router.push(`${paths.facilityAdmin.schedule}?unit=${floor.id}`) },
          { key: 'edit', icon: 'solar:pen-bold', tooltip: 'Edit floor', onClick: () => setEditor({ careType: floor.careType, floor }) },
          { key: 'delete', icon: 'solar:trash-bin-trash-bold', tooltip: 'Delete floor', color: 'error', onClick: () => setFloorToDelete(floor) },
        ]}
      />
    );

    if (isPhone) return <ListItemRow key={floor.id} title={floor.name} description={describeFloorStaffing(floor)} actions={actions} />;

    return (
      <TableRow key={floor.id} hover>
        <TableCell sx={{ typography: 'subtitle2' }}>{floor.name}</TableCell>
        <TableCell>{floor.medTechs}</TableCell>
        <TableCell>{floor.cnas}</TableCell>
        <TableCell>{actions}</TableCell>
      </TableRow>
    );
  };

  const renderUnit = (unitType) => {
    const floors = facility.floors.filter(({ careType }) => careType === unitType);
    const positions = floors.reduce((sum, floor) => sum + getFloorPositions(floor), 0);
    const isOpen = !closedUnits.includes(unitType);

    return (
      <Card key={unitType}>
        <ButtonBase
          aria-expanded={isOpen}
          onClick={() => toggleUnit(unitType)}
          sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1.5, width: 1, textAlign: 'left', justifyContent: 'flex-start', bgcolor: (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.06) }}
        >
          <Box
            sx={{
              px: 1.25,
              py: 0.75,
              borderRadius: 1.25,
              color: 'primary.main',
              typography: 'subtitle2',
              bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.12),
            }}
          >
            {UNIT_PREFIXES[unitType]}
          </Box>
          <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
            {CARE_TYPE_LABELS[unitType]}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {pluralize(floors.length, 'floor')}
          </Typography>
          <Iconify icon="eva:arrow-ios-downward-fill" sx={{ transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }} />
        </ButtonBase>

        <Collapse in={isOpen}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
            <Typography variant="subtitle2">{pluralize(positions, 'position')} per shift</Typography>
            <Button size="small" variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => setEditor({ careType: unitType })}>
              Add floor
            </Button>
          </Stack>
          {isPhone ? (
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', borderTop: '1px dashed', borderColor: 'divider' }}>
              {floors.map(renderFloor)}
            </Box>
          ) : (
            <Table size="small" sx={{ tableLayout: 'fixed', '& th:first-of-type, & td:first-of-type': { pl: 3 } }}>
              <TableHeadCustom headLabel={COLUMNS} />
              <TableBody>{floors.map(renderFloor)}</TableBody>
            </Table>
          )}
        </Collapse>
      </Card>
    );
  };

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <div>
          <Typography variant="h6" component="h2">
            Units &amp; floors
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Required staff per shift
          </Typography>
        </div>
        <Label>{`${pluralize(getPositionsPerShift(facility), 'position')} per shift`}</Label>
      </Stack>

      {getUnitCareTypes(facility.careType).map(renderUnit)}

      {editor && <FloorDialog {...editor} onClose={() => setEditor(null)} />}
      <ConfirmDialog
        open={!!floorToDelete}
        onClose={() => setFloorToDelete(null)}
        title="Delete floor?"
        content={floorToDelete && `${getFloorLabel(floorToDelete)} will be removed from the schedule. Floors with assignments can’t be deleted.`}
        action={
          <LoadingButton variant="contained" color="error" loading={isLoading} onClick={handleDelete}>
            Delete
          </LoadingButton>
        }
      />
    </>
  );
}
