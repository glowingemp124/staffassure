const alwaysMatch = {};

// Compact sizing for phones. Every rule sits behind `down('sm')`, so larger screens are never affected.
const PHONE_STYLES = {
  MuiCard: () => ({ borderRadius: 12 }),
  MuiCardHeader: () => ({
    padding: '16px 16px 0',
    display: 'grid',
    columnGap: 8,
    alignItems: 'center',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    '& .MuiCardHeader-content': { display: 'contents' },
    '& .MuiCardHeader-title': { gridRow: 1, gridColumn: 1 },
    '& .MuiCardHeader-subheader': { gridRow: 2, gridColumn: '1 / -1', marginTop: 2 },
    '& .MuiCardHeader-action': { gridRow: 1, gridColumn: 2, margin: 0 },
    '& .MuiCardHeader-action > .MuiButton-text': { minWidth: 0, marginRight: -4 },
  }),
  MuiCardContent: () => ({ padding: 16, '&:last-child': { paddingBottom: 16 } }),
  MuiOutlinedInput: (theme) => ({
    '& .MuiOutlinedInput-input': { fontSize: 14 },
    // The endless transition keeps the browser's autofill colour from ever showing.
    '&& .MuiOutlinedInput-input:-webkit-autofill': {
      WebkitBoxShadow: 'none',
      WebkitTextFillColor: theme.vars.palette.text.primary,
      caretColor: theme.vars.palette.text.primary,
      transition: 'background-color 99999s',
    },
    '&:not(.MuiInputBase-sizeSmall):not(.MuiInputBase-multiline) .MuiOutlinedInput-input': { paddingTop: 12, paddingBottom: 12 },
    '& .MuiOutlinedInput-notchedOutline legend': { fontSize: '0.82em' },
  }),
  MuiAutocomplete: () => ({ '& .MuiOutlinedInput-root:not(.MuiInputBase-sizeSmall)': { paddingTop: 0, paddingBottom: 0 } }),
  MuiInputLabel: () => ({
    '&.MuiInputLabel-outlined:not(.MuiInputLabel-shrink):not(.MuiInputLabel-sizeSmall)': { transform: 'translate(14px, 12px) scale(1)' },
    '&.MuiInputLabel-outlined.MuiInputLabel-shrink': { transform: 'translate(14px, -9px) scale(0.82)' },
  }),
  MuiFormHelperText: () => ({ marginTop: 4, marginLeft: 4 }),
  MuiButton: () => ({ '&.MuiButton-sizeLarge': { height: 44 } }),
  MuiTab: () => ({ minHeight: 44 }),
  MuiTableCell: () => ({
    padding: '10px 12px',
    '&.MuiTableCell-head': { fontSize: 12 },
    '&.MuiTableCell-sizeSmall': { padding: '6px 12px' },
  }),
  MuiTablePagination: () => ({
    '& .MuiTablePagination-toolbar': { height: 52, minHeight: 52, padding: '0 8px 0 16px' },
    '& .MuiTablePagination-spacer, & .MuiTablePagination-selectLabel, & .MuiTablePagination-input': { display: 'none' },
    '& .MuiTablePagination-displayedRows': { marginRight: 'auto' },
    '& .MuiTablePagination-actions': { marginRight: 0 },
  }),
  MuiStepLabel: () => ({ '& .MuiStepLabel-label.MuiStepLabel-alternativeLabel': { fontSize: 11.5, lineHeight: 1.35, marginTop: 6 } }),
  MuiAlert: () => ({ padding: '4px 12px' }),
  MuiDialogTitle: () => ({ padding: 16 }),
  MuiDialogContent: () => ({ padding: '0 16px' }),
  MuiDialogActions: () => ({ padding: 16 }),
};

export const withPhoneStyles = (components) =>
  Object.entries(PHONE_STYLES).reduce(
    (result, [name, getStyle]) => ({
      ...result,
      [name]: {
        ...result[name],
        variants: [...(result[name]?.variants ?? []), { props: alwaysMatch, style: ({ theme }) => ({ [theme.breakpoints.down('sm')]: getStyle(theme) }) }],
      },
    }),
    components
  );
