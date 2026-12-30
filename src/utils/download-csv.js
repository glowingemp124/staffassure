/** Prefixes formula characters so a spreadsheet never runs exported text as a formula. */
const toCell = (value) => {
  const text = String(value ?? '').replace(/^\s*[=+@-]/, "'$&");
  return `"${text.replace(/"/g, '""')}"`;
};

export const downloadCsv = (fileName, rows) => {
  const content = rows.map((row) => row.map(toCell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
