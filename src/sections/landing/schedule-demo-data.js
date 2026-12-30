export const DEMO_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const DEMO_ROWS = [
  { position: 'Med Tech', staff: ['Grace L.', 'Jay P.', 'Lily H.', null, 'Rosa P.'] },
  { position: 'CNA 1', staff: ['Amy K.', null, 'Jude C.', 'Maya C.', 'Ali K.'] },
  { position: 'CNA 2', staff: ['Ines B.', 'Theo B.', null, 'Ben T.', 'Alex W.'] },
  { position: 'Charge nurse', staff: ['Emma T.', 'Elena H.', 'Leah D.', 'Nina C.', 'Isla P.'] },
];

export const DEMO_GAPS = {
  '0-3': {
    title: 'Med Tech, Thursday',
    reason: 'No one is assigned yet',
    candidates: [
      { name: 'Noah R.', hours: 24 },
      { name: 'Oliver P.', hours: 32 },
      { name: 'Jay P.', hours: 40 },
    ],
  },
  '1-1': {
    title: 'CNA 1, Tuesday',
    reason: 'No one is assigned yet',
    candidates: [
      { name: 'Ruth G.', hours: 16 },
      { name: 'Kai D.', hours: 24 },
      { name: 'Jude C.', hours: 40 },
    ],
  },
  '2-2': {
    title: 'CNA 2, Wednesday',
    isCallOut: true,
    reason: 'Owen W. called out sick',
    candidates: [
      { name: 'Hannah G.', hours: 24 },
      { name: 'Luis D.', hours: 32 },
      { name: 'Alex W.', hours: 40 },
    ],
  },
};

export const DEMO_TOTAL = DEMO_ROWS.length * DEMO_DAYS.length;

export const DEMO_OVERTIME_HOURS = 40;
