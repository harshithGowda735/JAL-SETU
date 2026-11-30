import type { FacilityRecord } from './types';

/**
 * INITIAL FACILITY DATA
 * Minimal seed: Exactly 2 facilities for School 1, and 2 facilities for School 2.
 * Total 4 assets across drinking water, handwashing, sanitation, and water tank.
 */
export const INITIAL_MOCK_FACILITIES: FacilityRecord[] = [
  // Govt. Higher Secondary School, Mandi (sch-mnd-01)
  {
    id: 'fac-mnd-01',
    schoolId: 'sch-mnd-01',
    name: 'Main RO Drinking Fountain',
    code: 'FAC-DW-01',
    type: 'drinking_water',
    location: 'Block A Main Courtyard (Ground Floor)',
    status: 'functional',
    lastInspectionDate: '2026-11-26',
    description: 'Dual-spout stainless steel drinking water fountain connected to central commercial RO purifier.',
    createdAt: '2026-08-16T10:00:00Z',
    updatedAt: '2026-11-26T14:30:00Z',
  },
  {
    id: 'fac-mnd-04',
    schoolId: 'sch-mnd-01',
    name: 'Junior Assembly Handwash Trough',
    code: 'FAC-HW-02',
    type: 'handwashing',
    location: 'Assembly Ground Verandah',
    status: 'needs_repair',
    lastInspectionDate: '2026-11-26',
    description: 'Group washing trough with 6 push-taps. Tap #3 cartridge leaking, repair in progress.',
    createdAt: '2026-08-16T11:30:00Z',
    updatedAt: '2026-11-26T16:00:00Z',
  },

  // Kullu Valley Girls Senior Secondary (sch-klu-02)
  {
    id: 'fac-klu-01',
    schoolId: 'sch-klu-02',
    name: 'Girls Restroom Latrine Block',
    code: 'FAC-SAN-01',
    type: 'toilet',
    location: 'East Wing Sanitation Block',
    status: 'functional',
    lastInspectionDate: '2026-11-28',
    description: 'Gender-segregated latrine block with continuous running water and functional incinerator unit.',
    createdAt: '2026-08-18T11:00:00Z',
    updatedAt: '2026-11-28T16:15:00Z',
  },
  {
    id: 'fac-klu-02',
    schoolId: 'sch-klu-02',
    name: 'Overhead Potable Storage Tank',
    code: 'FAC-WT-01',
    type: 'water_tank',
    location: 'Central Terrace Rooftop',
    status: 'functional',
    lastInspectionDate: '2026-11-28',
    description: '2,000L food-grade polyethylene water storage tank with float valve and covered inspection hatch.',
    createdAt: '2026-08-18T11:30:00Z',
    updatedAt: '2026-11-28T16:15:00Z',
  },
];
