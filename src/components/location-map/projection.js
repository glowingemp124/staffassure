const EARTH_RADIUS = 6378137;
const TILE_SIZE = 256;

const toRadians = (degrees) => (degrees * Math.PI) / 180;
const toDegrees = (radians) => (radians * 180) / Math.PI;

/** Web Mercator, the projection Google Maps uses. Returns metres, with y growing southwards like the screen. */
export const project = ({ lat, lng }) => ({
  x: EARTH_RADIUS * toRadians(lng),
  y: -EARTH_RADIUS * Math.log(Math.tan(Math.PI / 4 + toRadians(lat) / 2)),
});

const round = (degrees) => Number(degrees.toFixed(6));

export const unproject = ({ x, y }) => ({
  lat: round(toDegrees(2 * Math.atan(Math.exp(-y / EARTH_RADIUS)) - Math.PI / 2)),
  lng: round(toDegrees(x / EARTH_RADIUS)),
});

export const getPixelsPerMetre = (zoom) => (TILE_SIZE * 2 ** zoom) / (2 * Math.PI * EARTH_RADIUS);
