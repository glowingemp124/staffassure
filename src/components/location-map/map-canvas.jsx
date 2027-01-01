import { useId } from 'react';

import Box from '@mui/material/Box';

import { varAlpha, stylesMode } from 'src/theme/styles';

/** The drawing repeats every 800 metres. */
const SIZE = 800;

const SIDE_STREETS = ['M0 130H400', 'M0 260H800', 'M400 120H800', 'M0 520H400', 'M0 660H800', 'M400 560H560', 'M110 0V400', 'M250 0V800', 'M130 400V800', 'M560 0V800', 'M690 0V260', 'M690 400V800'];
const MAIN_ROADS = ['M0 0H800', 'M0 400H800', 'M0 0V800', 'M400 0V800', 'M0 800H800', 'M800 0V800'];

const wrap = (value) => ((value % SIZE) + SIZE) % SIZE;

/** Stands in for real map tiles. Streets are made up, but they move and zoom with the coordinates. */
export function MapCanvas({ center, scale }) {
  const id = useId();

  return (
    <Box
      component="svg"
      aria-hidden
      sx={{
        width: 1,
        height: 1,
        display: 'block',
        '& .land': { fill: (theme) => theme.vars.palette.grey[200] },
        '& .park': { fill: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16) },
        '& .road': { fill: 'none', stroke: (theme) => theme.vars.palette.common.white },
        [stylesMode.dark]: {
          '& .land': { fill: (theme) => theme.vars.palette.grey[800] },
          '& .road': { stroke: (theme) => theme.vars.palette.grey[700] },
        },
      }}
    >
      <defs>
        <pattern id={id} width={SIZE} height={SIZE} patternUnits="userSpaceOnUse" patternTransform={`scale(${scale}) translate(${-wrap(center.x)} ${-wrap(center.y)})`}>
          <rect className="land" width={SIZE} height={SIZE} />
          <rect className="park" x={415} y={415} width={135} height={135} rx={8} />
          <rect className="park" x={10} y={535} width={110} height={115} rx={8} />
          <path className="road" d={SIDE_STREETS.join('')} strokeWidth={9} />
          <path className="road" d={MAIN_ROADS.join('')} strokeWidth={20} />
        </pattern>
      </defs>
      <svg x="50%" y="50%" overflow="visible">
        <rect x={-2000} y={-2000} width={4000} height={4000} fill={`url(#${id})`} />
      </svg>
    </Box>
  );
}
