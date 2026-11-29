import type { BaseEntity, FacilityStatus } from '@/types';

export interface SchoolRecord extends BaseEntity {
  name: string;
  code: string;
  organizationId: string;
  district: string;
  address: string;
  contactPerson: string;
  contactEmail: string;
  studentCount: number;
  facilityCount: number;
  functionalFacilityCount: number;
  status: FacilityStatus;
  lastInspectionDate: string;
  openTicketsCount: number;
}

export interface OrganizationActivity {
  id: string;
  schoolId: string;
  schoolName: string;
  type: 'inspection' | 'repair' | 'registration' | 'status_change';
  description: string;
  timestamp: string;
  status?: FacilityStatus;
}

export interface NewSchoolInput {
  name: string;
  code: string;
  district: string;
  address: string;
  contactPerson: string;
  contactEmail: string;
  facilityCount?: number;
}
