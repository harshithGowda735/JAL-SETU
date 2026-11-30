import type { InspectionRecord } from './types';

/**
 * INITIAL INSPECTIONS DATA
 * Minimal seed: Exactly 2 audit logs recorded for School 1 facilities.
 * 1 Functional inspection and 1 Needs Repair inspection generating an actionable finding.
 */
export const INITIAL_MOCK_INSPECTIONS: InspectionRecord[] = [
  {
    id: 'insp-2026-1126-01',
    schoolId: 'sch-mnd-01',
    schoolName: 'Govt. Higher Secondary School, Mandi',
    facilityId: 'fac-mnd-01',
    facilityName: 'Main RO Drinking Fountain',
    facilityCode: 'FAC-DW-01',
    facilityType: 'drinking_water',
    inspectorId: 'user-inspector-1',
    inspectorName: 'Field WASH Inspector',
    inspectorRole: 'inspector',
    inspectionDate: '2026-11-26',
    inspectionTime: '14:30',
    responses: {
      dw_water_available: 'yes',
      dw_dispenser_functional: 'yes',
      dw_area_accessible: 'yes',
      dw_visible_damage: 'no',
    },
    observations: 'Water pressure steady at 45 L/min. Dispenser clean and drip tray draining properly. Purifier pre-filters checked.',
    photos: [],
    outcomeStatus: 'functional',
    statusReason: 'All applicable operational criteria passed inspection verification.',
    createdAt: '2026-11-26T14:30:00Z',
    updatedAt: '2026-11-26T14:30:00Z',
  },
  {
    id: 'insp-2026-1126-02',
    schoolId: 'sch-mnd-01',
    schoolName: 'Govt. Higher Secondary School, Mandi',
    facilityId: 'fac-mnd-04',
    facilityName: 'Junior Assembly Handwash Trough',
    facilityCode: 'FAC-HW-02',
    facilityType: 'handwashing',
    inspectorId: 'user-school-admin-1',
    inspectorName: 'School Administrator',
    inspectorRole: 'school_admin',
    inspectionDate: '2026-11-26',
    inspectionTime: '16:00',
    responses: {
      hw_water_available: 'yes',
      hw_soap_available: 'yes',
      hw_station_functional: 'yes',
      hw_station_accessible: 'yes',
      hw_area_clean: 'no',
    },
    observations: 'Tap #3 has a slight washer leak leading to wet mud pool near drainage channel. Maintenance requested to replace cartridge.',
    photos: [],
    outcomeStatus: 'needs_repair',
    statusReason: '1 issue(s) identified requiring maintenance: Drainage clear of food scraps, paper, standing mud, or bio-hazards.',
    createdAt: '2026-11-26T16:00:00Z',
    updatedAt: '2026-11-26T16:00:00Z',
  },
];
