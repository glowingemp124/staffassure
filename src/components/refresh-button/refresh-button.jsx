import { useState, useEffect } from 'react';

import Tooltip from '@mui/material/Tooltip';
import { keyframes } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

const spin = keyframes({ to: { transform: 'rotate(360deg)' } });

export function RefreshButton({ onRefresh, isRefreshing = false, sx, ...other }) {
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    if (isRefreshing) setIsSpinning(true);
  }, [isRefreshing]);

  const handleTurnComplete = () => {
    if (!isRefreshing) setIsSpinning(false);
  };

  return (
    <Tooltip title="Refresh data">
      <span>
        <IconButton size="small" aria-label="Refresh data" disabled={isRefreshing} onClick={onRefresh} sx={{ color: 'text.secondary', ...sx }} {...other}>
          <Iconify
            icon="solar:refresh-bold"
            onAnimationIteration={handleTurnComplete}
            sx={{
              ...(isSpinning && { animation: `${spin} 0.7s linear infinite` }),
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          />
        </IconButton>
      </span>
    </Tooltip>
  );
}
