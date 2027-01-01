import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { MapCanvas } from './map-canvas';
import { project, unproject, getPixelsPerMetre } from './projection';

const ZOOM = { MIN: 14, MAX: 19, DEFAULT: 17 };

const PIN_SIZE = 40;

const ARROW_STEPS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const ARROW_PIXELS = 4;

const isSamePlace = (a, b) => a.lat === b.lat && a.lng === b.lng;

/**
 * Shows a pin at `location` as `{ lat, lng }`. Pass `onChange` to let people move it.
 * The map is a drawing until a maps provider is connected; replace this component then and keep its props.
 */
export function LocationMap({ location, onChange, label = 'Facility location', sx }) {
  const mapRef = useRef(null);
  const ownChange = useRef(null);
  const [center, setCenter] = useState(location);
  const [zoom, setZoom] = useState(ZOOM.DEFAULT);
  const [dragOffset, setDragOffset] = useState(null);

  // A new address recentres the map. Moving the pin doesn't.
  useEffect(() => {
    if (!ownChange.current || !isSamePlace(ownChange.current, location)) setCenter(location);
  }, [location]);

  const scale = getPixelsPerMetre(zoom);
  const origin = project(center);
  const pin = project(location);
  const offset = dragOffset ?? { x: (pin.x - origin.x) * scale, y: (pin.y - origin.y) * scale };

  const moveTo = ({ x, y }) => {
    const next = unproject({ x: origin.x + x / scale, y: origin.y + y / scale });
    ownChange.current = next;
    onChange(next);
  };

  const getOffset = ({ clientX, clientY }) => {
    const { left, top, width, height } = mapRef.current.getBoundingClientRect();
    const limit = (value, size) => Math.max(-size / 2, Math.min(size / 2, value));
    return { x: limit(clientX - left - width / 2, width), y: limit(clientY - top - height / 2, height) };
  };

  const changeZoom = (step) => {
    setCenter(location);
    setZoom(zoom + step);
  };

  const handleKeyDown = (event) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    moveTo({ x: offset.x + step[0] * ARROW_PIXELS, y: offset.y + step[1] * ARROW_PIXELS });
  };

  const handleDrop = () => {
    if (dragOffset) moveTo(dragOffset);
    setDragOffset(null);
  };

  const pinProps = onChange && {
    role: 'button',
    tabIndex: 0,
    'aria-label': 'Location pin. Use the arrow keys to move it.',
    onKeyDown: handleKeyDown,
    onClick: (event) => event.stopPropagation(),
    onPointerDown: (event) => event.currentTarget.setPointerCapture(event.pointerId),
    onPointerMove: (event) => event.currentTarget.hasPointerCapture(event.pointerId) && setDragOffset(getOffset(event)),
    onPointerUp: handleDrop,
    onPointerCancel: () => setDragOffset(null),
  };

  return (
    <Box role="group" aria-label={label} sx={{ height: { xs: 200, sm: 260 }, overflow: 'hidden', borderRadius: 1.5, position: 'relative', border: '1px solid', borderColor: 'divider', ...sx }}>
      <Box ref={mapRef} onClick={onChange && ((event) => moveTo(getOffset(event)))} sx={{ height: 1, cursor: onChange && 'crosshair' }}>
        <MapCanvas center={origin} scale={scale} />

        <Box
          {...pinProps}
          sx={{
            top: '50%',
            left: '50%',
            width: PIN_SIZE,
            height: PIN_SIZE,
            position: 'absolute',
            color: 'primary.main',
            borderRadius: 1,
            filter: 'drop-shadow(0 3px 4px rgba(0, 0, 0, 0.32))',
            pointerEvents: onChange ? 'auto' : 'none',
            touchAction: 'none',
            cursor: dragOffset ? 'grabbing' : 'grab',
            '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
          }}
          style={{ transform: `translate(${offset.x - PIN_SIZE / 2}px, ${offset.y - PIN_SIZE}px)` }}
        >
          <Iconify icon="solar:map-point-bold" width={PIN_SIZE} />
        </Box>
      </Box>

      <Stack sx={{ top: 8, right: 8, position: 'absolute', borderRadius: 1, bgcolor: 'background.paper', boxShadow: (theme) => theme.customShadows.z8 }}>
        <IconButton size="small" aria-label="Zoom in" disabled={zoom === ZOOM.MAX} onClick={() => changeZoom(1)}>
          <Iconify icon="mingcute:add-line" width={18} />
        </IconButton>
        <IconButton size="small" aria-label="Zoom out" disabled={zoom === ZOOM.MIN} onClick={() => changeZoom(-1)}>
          <Iconify icon="mingcute:minimize-line" width={18} />
        </IconButton>
      </Stack>

      <Typography variant="caption" sx={{ left: 8, bottom: 8, px: 0.75, borderRadius: 0.75, position: 'absolute', color: 'text.secondary', bgcolor: 'background.paper' }}>
        Sample map
      </Typography>
    </Box>
  );
}
