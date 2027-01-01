import { MOCK_PLACES } from './data/places';

const MAX_RESULTS = 5;
const SPREAD_DEGREES = 0.03;

const normalize = (text) => text.trim().toLowerCase();

const getCity = ({ address }) => normalize(address.split(',')[1]);

const getOffset = (text, seed) => {
  const hash = [...text].reduce((sum, letter) => (sum * seed + letter.charCodeAt(0)) % 9973, 7);
  return (hash / 9973 - 0.5) * SPREAD_DEGREES;
};

/** Gives an address the same spot every time: near its city when that is known, otherwise near the first sample. */
export const geocode = (address) => {
  const text = normalize(address);
  const known = MOCK_PLACES.find((place) => normalize(place.address) === text);
  if (known) return known.location;

  const { location } = MOCK_PLACES.find((place) => text.includes(getCity(place))) ?? MOCK_PLACES[0];
  return { lat: Number((location.lat + getOffset(text, 31)).toFixed(6)), lng: Number((location.lng + getOffset(text, 37)).toFixed(6)) };
};

/** Sample matches first, then the typed address itself, so any address can be used. */
export const searchPlaces = (keyword) => {
  const words = normalize(keyword).split(/[\s,]+/).filter(Boolean);
  if (!words.length) return [];

  const matches = MOCK_PLACES.filter(({ address }) => words.every((word) => normalize(address).includes(word))).slice(0, MAX_RESULTS);
  const isListed = matches.some(({ address }) => normalize(address) === normalize(keyword));
  return isListed ? matches : [...matches, { address: keyword.trim(), location: geocode(keyword) }];
};
