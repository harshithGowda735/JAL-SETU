import type { BaseEntity, FacilityType, FacilityStatus } from '@/types';

export interface FacilityRecord extends BaseEntity {
  schoolId: string;
  name: string;
  code: string;
  type: FacilityType;
  location: string;
  status: FacilityStatus;
  lastInspectionDate: string | null;
  description?: string;
}

export interface NewFacilityInput {
  schoolId: string;
  name: string;
  code: string;
  type: FacilityType;
  location: string;
  description?: string;
}

export interface FacilityCategoryMeta {
  type: FacilityType;
  label: string;
  shortLabel: string;
  description: string;
}

export const FACILITY_CATEGORIES: FacilityCategoryMeta[] = [
  {
    type: 'drinking_water',
    label: 'Drinking-Water Point',
    shortLabel: 'Drinking Water',
    description: 'RO purifiers, cooler taps, clean borehole fountains, and potable water stations.',
  },
  {
    type: 'handwashing',
    label: 'Handwashing Station',
    shortLabel: 'Handwashing',
    description: 'Basins, group washing troughs, soap dispensers, and hygiene washing points.',
  },
  {
    type: 'toilet',
    label: 'Toilet & Sanitation',
    shortLabel: 'Toilet',
    description: 'Student and staff latrine cubicles, urinals, and accessible sanitation blocks.',
  },
  {
    type: 'water_tank',
    label: 'Water Storage Tank',
    shortLabel: 'Storage Tank',
    description: 'Overhead gravity tanks, ground cisterns, rainwater collection buffers, and reservoirs.',
  },
];
