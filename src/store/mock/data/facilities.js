import { ROLES } from 'src/constants/roles';
import { CARE_TYPES, INVITATION_STATUS } from 'src/constants/facility';

const { ASSISTED_LIVING, MEMORY_CARE, COMBINED } = CARE_TYPES;
const { ACCEPTED, PENDING } = INVITATION_STATUS;

export const MOCK_FACILITIES = [
  {
    name: 'Willow Park',
    ageInDays: 425,
    careType: COMBINED,
    address: '120 Willow Lane, Lakewood',
    phone: '+12025550140',
    email: 'office@willow.example',
    floors: [
      { careType: ASSISTED_LIVING, name: 'Floor 1', medTechs: 1, cnas: 1 },
      { careType: ASSISTED_LIVING, name: 'Floor 2', medTechs: 1, cnas: 1 },
      { careType: ASSISTED_LIVING, name: 'Floor 3', medTechs: 1, cnas: 2 },
      { careType: MEMORY_CARE, name: 'Floor 1', medTechs: 1, cnas: 4 },
    ],
    accounts: [
      { role: ROLES.FACILITY_ADMIN, name: 'Dana Reed', email: 'dana@willow.example', status: ACCEPTED },
      { role: ROLES.FACILITY_DIRECTOR, name: 'Evelyn Hart', email: 'evelyn@willow.example', status: ACCEPTED },
      { role: ROLES.FACILITY_SUPERVISOR, name: 'Lucas Park', email: 'lucas@willow.example', status: ACCEPTED },
    ],
  },
  {
    name: 'Cedar Grove',
    ageInDays: 3,
    careType: MEMORY_CARE,
    address: '68 Cedar Drive, Fairview',
    phone: '+12025550160',
    email: 'hello@cedar.example',
    floors: [{ careType: MEMORY_CARE, name: 'Floor 1', medTechs: 1, cnas: 4 }],
    accounts: [
      { role: ROLES.FACILITY_ADMIN, name: 'Maya Hall', email: 'maya@cedar.example', status: PENDING },
      { role: ROLES.FACILITY_DIRECTOR, name: 'Ravi Patel', email: 'ravi@cedar.example', status: PENDING },
    ],
  },
  {
    name: 'Maple House',
    ageInDays: 212,
    careType: ASSISTED_LIVING,
    address: '42 Maple Road, Lakewood',
    phone: '+12025550164',
    email: 'office@maple.example',
    floors: [
      { careType: ASSISTED_LIVING, name: 'Floor 1', medTechs: 1, cnas: 1 },
      { careType: ASSISTED_LIVING, name: 'Floor 2', medTechs: 1, cnas: 1 },
      { careType: ASSISTED_LIVING, name: 'Floor 3', medTechs: 1, cnas: 2 },
    ],
    accounts: [
      { role: ROLES.FACILITY_ADMIN, name: 'Mina Cole', email: 'mina@maple.example', status: ACCEPTED },
      { role: ROLES.FACILITY_DIRECTOR, name: 'Owen Lee', email: 'owen@maple.example', status: ACCEPTED },
      { role: ROLES.FACILITY_SUPERVISOR, name: 'Zara Reed', email: 'zara@maple.example', status: ACCEPTED },
    ],
  },
];
