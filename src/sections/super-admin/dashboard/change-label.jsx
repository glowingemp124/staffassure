import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

export function ChangeLabel({ change, unit = '%', isUpGood = false, steadyBelow = 2 }) {
  if (change === null) return null;

  const isSteady = Math.abs(change) < steadyBelow;
  const color = change > 0 === isUpGood ? 'success' : 'error';

  return (
    <Label
      color={isSteady ? 'default' : color}
      startIcon={change ? <Iconify icon={change > 0 ? 'eva:arrow-upward-fill' : 'eva:arrow-downward-fill'} /> : undefined}
      title="Compared with the previous period"
    >
      {`${Math.abs(change)}${unit}`}
    </Label>
  );
}
