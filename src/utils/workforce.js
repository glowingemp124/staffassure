import { fDate } from './format-time';

export const formatShiftDate = ({ date, name }) => `${fDate(date, 'ddd, D MMM')}, ${name.toLowerCase()} shift`;

export const formatShiftPlace = ({ unitName, label }) => `${unitName}, ${label}`;
