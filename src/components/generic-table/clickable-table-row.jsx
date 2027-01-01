import TableRow from '@mui/material/TableRow';

import { getRowClickProps } from './row-click';

/** Table row that opens its details on click. Keep a view action in the row for keyboard users. */
export function ClickableTableRow({ onOpen, children }) {
  return (
    <TableRow hover {...getRowClickProps(onOpen)} sx={{ cursor: onOpen && 'pointer' }}>
      {children}
    </TableRow>
  );
}
