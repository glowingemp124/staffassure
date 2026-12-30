import { Label } from 'src/components/label';

export function StatusLabel({ status, options }) {
  const option = options.find((item) => item.value === status);

  return <Label color={option?.color}>{option?.label ?? status}</Label>;
}
