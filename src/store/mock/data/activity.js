export const MOCK_PLATFORM_ACTIVITY = [
  { message: 'Created facility and sent 2 invitations', facilityName: 'Cedar Grove', actor: 'Super Admin', hoursAgo: 72 },
  { message: 'Facility Admin activated their account', facilityName: 'Willow Park', actor: 'Dana Reed', hoursAgo: 120 },
];

export const MOCK_FACILITY_ACTIVITY = {
  'Willow Park': [
    { message: 'Published 12 shifts', actor: 'Dana Reed', hoursAgo: 3 },
    { message: 'Reviewed weekly coverage', actor: 'Evelyn Hart', hoursAgo: 7 },
    { message: 'Approved time off for Zoe Khan', actor: 'Dana Reed', hoursAgo: 26 },
    { message: 'Added Joe Stone as CNA', actor: 'Dana Reed', hoursAgo: 50 },
  ],
  'Maple House': [
    { message: 'Published 8 shifts', actor: 'Mina Cole', hoursAgo: 5 },
    { message: 'Approved 8 hours for Holly Price', actor: 'Mina Cole', hoursAgo: 28 },
  ],
};
