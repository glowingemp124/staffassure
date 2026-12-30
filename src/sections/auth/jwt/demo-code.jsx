import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useCopyToClipboard } from 'src/hooks/use-copy-to-clipboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

export function DemoCode({ code }) {
  const { copy, copiedText } = useCopyToClipboard();
  const isCopied = copiedText === code;

  const handleCopy = async () => {
    if (await copy(code)) {
      toast.success('Code copied');
    } else {
      toast.error('Couldn’t copy the code. Select it and copy it manually.');
    }
  };

  return (
    <Box sx={{ mb: 3, py: 1.5, pl: 2, pr: 1, gap: 2, display: 'flex', borderRadius: 1.5, alignItems: 'center', bgcolor: 'background.neutral' }}>
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          Demo code (email isn’t connected yet)
        </Typography>
        <Typography variant="h5" component="p" sx={{ letterSpacing: '0.2em', userSelect: 'all' }}>
          {code}
        </Typography>
      </Box>
      <Tooltip title={isCopied ? 'Copied' : 'Copy code'}>
        <IconButton aria-label="Copy code" onClick={handleCopy} color={isCopied ? 'success' : 'default'}>
          <Iconify icon={isCopied ? 'solar:check-circle-bold' : 'solar:copy-bold'} />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
