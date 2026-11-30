import type { SchoolRecord, OrganizationActivity } from './types';

/**
 * INITIAL SCHOOL DATA
 * Minimal initial seed: Exactly 2 schools and 2 activity items.
 * Operates client-side with persistent state.
 */
export const INITIAL_MOCK_SCHOOLS: SchoolRecord[] = [
  {
    id: 'sch-mnd-01',
    name: 'Govt. Higher Secondary School, Mandi',
    code: 'SCH-MND-042',
    organizationId: 'org-akshaya-01',
    district: 'Mandi',
    address: 'Near Victoria Bridge, Mandi Town, HP 175001',
    contactPerson: 'School Principal',
    contactEmail: 'principal@mandigovtschool.edu',
    studentCount: 450,
    facilityCount: 2,
    functionalFacilityCount: 1,
    status: 'needs_repair',
    lastInspectionDate: '2026-11-26',
    openTicketsCount: 1,
    createdAt: '2026-08-15T09:00:00Z',
    updatedAt: '2026-11-26T14:30:00Z',
  },
  {
    id: 'sch-klu-02',
    name: 'Kullu Valley Girls Senior Secondary',
    code: 'SCH-KLU-108',
    organizationId: 'org-akshaya-01',
    district: 'Kullu',
    address: 'Dhalpur Ground East, Kullu, HP 175101',
    contactPerson: 'Campus Head',
    contactEmail: 'contact@kullugirlsschool.org',
    studentCount: 380,
    facilityCount: 2,
    functionalFacilityCount: 2,
    status: 'functional',
    lastInspectionDate: '2026-11-28',
    openTicketsCount: 0,
    createdAt: '2026-08-18T10:30:00Z',
    updatedAt: '2026-11-28T16:15:00Z',
  },
];

export const INITIAL_MOCK_ACTIVITIES: OrganizationActivity[] = [
  {
    id: 'act-01',
    schoolId: 'sch-mnd-01',
    schoolName: 'Govt. Higher Secondary School, Mandi',
    type: 'inspection',
    description: 'Field inspection completed: Tap #3 cartridge requires replacement.',
    timestamp: 'Today, 2:30 PM',
    status: 'needs_repair',
  },
  {
    id: 'act-02',
    schoolId: 'sch-klu-02',
    schoolName: 'Kullu Valley Girls Senior Secondary',
    type: 'inspection',
    description: 'Quarterly WASH audit completed: All sanitary assets operating nominally.',
    timestamp: 'Yesterday, 11:15 AM',
    status: 'functional',
  },
];
