import type { UserRole } from '@/types';
import type { RepeatFailurePattern } from '@/features/maintenance/types';

export type DateRangePreset = 'ALL' | '30_DAYS' | '90_DAYS' | 'THIS_YEAR';

export interface ReportFilters {
  schoolId: string; // 'ALL' or specific school ID
  district: string; // 'ALL' or specific district name
  facilityCategory: string; // 'ALL' or FacilityType
  dateRange: DateRangePreset;
}

export interface FacilityConditionSummary {
  functional: number;
  needsRepair: number;
  nonFunctional: number;
  unknown: number;
  underMaintenance: number;
  totalFacilities: number;
  assessedFacilities: number;
  functionalRate: number | null; // null if denominator is 0
  coverageRate: number; // percentage of registered facilities with at least 1 inspection
}

export interface VerificationPerformanceSummary {
  openRequests: number; // requests not verified or resolved
  completedPendingVerification: number; // requests in 'completed' status
  verifiedCount: number; // requests in 'verified' status
  resolvedCount: number; // requests in 'resolved' status
  totalRequests: number;
  averageTurnaroundDays: number | null; // null if 0 verified requests
  verifiedTurnaroundRecordsCount: number;
}

export interface SchoolAttentionSummary {
  schoolId: string;
  schoolName: string;
  district: string;
  studentCount: number;
  totalFacilities: number;
  nonFunctionalCount: number;
  needsRepairCount: number;
  uninspectedCount: number;
  openTicketsCount: number;
  repeatDefectsCount: number;
  urgencyScore: number;
  attentionReason: string;
}

export interface InspectionActivityTrendPoint {
  periodLabel: string; // e.g. "Oct 2026", "Nov 2026"
  inspectionsCount: number;
  findingsCount: number;
}

export interface MaintenanceStatusDistribution {
  status: string;
  count: number;
  color: string;
}

export interface OverallImpactReport {
  filters: ReportFilters;
  reportingPeriodLabel: string;
  totalSchools: number;
  totalStudentsMonitored: number;
  facilityCondition: FacilityConditionSummary;
  verificationPerformance: VerificationPerformanceSummary;
  schoolsRequiringAttention: SchoolAttentionSummary[];
  repeatFailurePatterns: RepeatFailurePattern[];
  activityTrends: InspectionActivityTrendPoint[];
  maintenanceStatusDistribution: MaintenanceStatusDistribution[];
  userRole: UserRole;
  isScopedToSingleSchool: boolean;
  schoolName?: string;
}
