import type { MaintenanceRequest, MaintenanceStaffMember } from './types';

export const AVAILABLE_MAINTENANCE_STAFF: MaintenanceStaffMember[] = [
  {
    id: 'user-maintenance-1',
    name: 'District WASH Technician 1',
    roleTitle: 'Lead Maintenance Specialist',
    contactNumber: '+91 98000 00001',
    email: 'maintenance.lead@district-wash.gov.in',
    assignedZone: 'Central & Northern Blocks',
    specialization: 'Plumbing, Piping & Water Dispensation Systems',
    activeRequestsCount: 1,
  },
  {
    id: 'maint-tech-2',
    name: 'District WASH Technician 2',
    roleTitle: 'Sanitation & Civil Systems Specialist',
    contactNumber: '+91 98000 00002',
    email: 'sanitation.tech@district-wash.gov.in',
    assignedZone: 'Southern Rural Cluster',
    specialization: 'Sanitation, Pan Fitting & Drainage Rehabilitation',
    activeRequestsCount: 0,
  },
  {
    id: 'maint-tech-3',
    name: 'District WASH Technician 3',
    roleTitle: 'Electromechanical & Storage Technician',
    contactNumber: '+91 98000 00003',
    email: 'storage.pump@district-wash.gov.in',
    assignedZone: 'High Altitude & Remote Schools',
    specialization: 'Storage Tanks, Solar Pumps & Float Valves',
    activeRequestsCount: 0,
  },
  {
    id: 'maint-tech-4',
    name: 'District WASH Technician 4',
    roleTitle: 'Field WASH Response Engineer',
    contactNumber: '+91 98000 00004',
    email: 'wash.response@state-infra.gov.in',
    assignedZone: 'Primary Schools Zone',
    specialization: 'Emergency Chlorination & Rapid Valve Replacement',
    activeRequestsCount: 0,
  },
];

/**
 * INITIAL MAINTENANCE REQUESTS
 * Minimal seed: Exactly 1 active work order.
 */
export const INITIAL_MOCK_MAINTENANCE_REQUESTS: MaintenanceRequest[] = [
  {
    id: 'maint-req-001',
    findingId: 'find-insp-2026-1126-02-hw_area_clean',
    inspectionId: 'insp-2026-1126-02',
    schoolId: 'sch-mnd-01',
    schoolName: 'Govt. Higher Secondary School, Mandi',
    facilityId: 'fac-mnd-04',
    facilityName: 'Junior Assembly Handwash Trough',
    facilityCode: 'FAC-HW-02',
    facilityType: 'handwashing',
    title: 'Repair Handwash Trough Tap #3 & Clean Drainage Channel',
    description:
      'Audit finding detected: Tap #3 has a slight washer leak leading to mud pool near drainage channel. Replace cartridge and clear drainage grate.',
    priority: 'medium',
    status: 'in_progress',
    assignedStaffId: 'user-maintenance-1',
    assignedStaffName: 'District WASH Technician 1',
    assignedAt: '2026-11-26 16:30',
    dueDate: '2026-11-29',
    createdBy: {
      id: 'user-school-admin-1',
      name: 'School Administrator',
      role: 'school_admin',
    },
    workUpdates: [
      {
        id: 'wu-001-1',
        timestamp: '2026-11-26 16:35',
        authorId: 'user-school-admin-1',
        authorName: 'School Administrator',
        authorRole: 'school_admin',
        statusTransition: 'assigned',
        notes: 'Dispatched repair ticket to District WASH Technician 1.',
      },
      {
        id: 'wu-001-2',
        timestamp: '2026-11-27 09:15',
        authorId: 'user-maintenance-1',
        authorName: 'District WASH Technician 1',
        authorRole: 'maintenance',
        statusTransition: 'in_progress',
        notes: 'Arrived on site. Sourced replacement washer cartridge and clearing drainage sediment.',
      },
    ],
    reworkCount: 0,
    rejectionHistory: [],
    createdAt: '2026-11-26T16:30:00Z',
    updatedAt: '2026-11-27T09:15:00Z',
  },
];
