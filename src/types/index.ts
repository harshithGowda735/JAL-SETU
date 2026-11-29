// ─── JALSETU Type Definitions ───

/** User roles within the platform */
export type UserRole = 'org_admin' | 'school_admin' | 'inspector' | 'maintenance';

/** Navigation item for sidebar / mobile nav */
export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  badge?: string | number;
  children?: NavItem[];
  roles?: UserRole[];
}

/** Base entity with timestamps */
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/** Organization */
export interface Organization extends BaseEntity {
  name: string;
  slug: string;
  logoUrl?: string;
  schoolCount: number;
}

/** School */
export interface School extends BaseEntity {
  name: string;
  organizationId: string;
  address: string;
  studentCount: number;
  facilityCount: number;
  lastInspectionDate?: string;
}

/** Facility types */
export type FacilityType = 'drinking_water' | 'handwashing' | 'toilet' | 'water_tank' | 'kitchen_water';

/** Facility status */
export type FacilityStatus = 'functional' | 'needs_repair' | 'non_functional' | 'under_maintenance' | 'unknown';

/** Facility */
export interface Facility extends BaseEntity {
  schoolId: string;
  type: FacilityType;
  name: string;
  code: string;
  location: string;
  status: FacilityStatus;
  lastInspectionDate?: string | null;
  description?: string;
}

/** Component size variants */
export type Size = 'sm' | 'md' | 'lg';

/** Component visual variants */
export type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
