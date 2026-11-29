import type { UserRole } from '@/types';
import type { SchoolRecord } from '@/features/schools/types';
import type { FacilityRecord } from '@/features/facilities/types';
import type { InspectionRecord, InspectionFinding } from '@/features/inspections/types';
import type { MaintenanceRequest } from '@/features/maintenance/types';
import { calculateFacilityRecoveryStatus } from '../maintenance/facilityRecovery.ts';
import { detectRepeatFailures } from '../maintenance/repeatFailures.ts';
import type {
  ReportFilters,
  OverallImpactReport,
  FacilityConditionSummary,
  VerificationPerformanceSummary,
  SchoolAttentionSummary,
  InspectionActivityTrendPoint,
  MaintenanceStatusDistribution,
} from './types';

/**
 * Filter data by date range preset
 */
export function isWithinDateRange(dateStr: string | null | undefined, preset: ReportFilters['dateRange']): boolean {
  if (!dateStr) return false;
  if (preset === 'ALL') return true;

  const targetTime = new Date(dateStr.replace(' ', 'T')).getTime();
  if (isNaN(targetTime)) return true;

  const now = Date.now();
  const diffDays = (now - targetTime) / (1000 * 60 * 60 * 24);

  switch (preset) {
    case '30_DAYS':
      return diffDays <= 30;
    case '90_DAYS':
      return diffDays <= 90;
    case 'THIS_YEAR': {
      const year = new Date(targetTime).getFullYear();
      const currentYear = new Date().getFullYear();
      return year === currentYear;
    }
    default:
      return true;
  }
}

/**
 * Calculates unified, authoritative impact and operational reports across the entire school platform.
 * Adheres strictly to the domain rules:
 * - Uses centralized facility recovery engine.
 * - Never counts completed-but-unverified repairs as verified.
 * - Never counts unknown facilities as functional.
 * - Excludes unknown/uninspected facilities from functional rate denominator.
 * - Handles empty datasets and missing dates safely without NaN errors.
 */
export function calculateImpactMetrics(params: {
  schools: SchoolRecord[];
  facilities: FacilityRecord[];
  inspections: InspectionRecord[];
  findings: InspectionFinding[];
  requests: MaintenanceRequest[];
  filters: ReportFilters;
  userRole: UserRole;
  userSchoolId?: string;
}): OverallImpactReport {
  const {
    schools,
    facilities,
    inspections,
    findings,
    requests,
    filters,
    userRole,
    userSchoolId,
  } = params;

  // 1. Enforce Role-Based Data Scoping
  const isSchoolAdmin = userRole === 'school_admin';
  const effectiveSchoolId = isSchoolAdmin && userSchoolId ? userSchoolId : filters.schoolId;

  // Filter schools
  const scopedSchools = schools.filter((s) => {
    if (effectiveSchoolId !== 'ALL' && s.id !== effectiveSchoolId) return false;
    if (filters.district !== 'ALL' && s.district !== filters.district) return false;
    return true;
  });

  const validSchoolIds = new Set(scopedSchools.map((s) => s.id));

  // Filter facilities
  const scopedFacilities = facilities.filter((f) => {
    if (!validSchoolIds.has(f.schoolId)) return false;
    if (filters.facilityCategory !== 'ALL' && f.type !== filters.facilityCategory) return false;
    return true;
  });

  const validFacilityIds = new Set(scopedFacilities.map((f) => f.id));

  // Filter inspections
  const scopedInspections = inspections.filter((i) => {
    if (!validSchoolIds.has(i.schoolId)) return false;
    if (!validFacilityIds.has(i.facilityId)) return false;
    if (!isWithinDateRange(i.inspectionDate, filters.dateRange)) return false;
    return true;
  });

  // Filter findings
  const scopedFindings = findings.filter((f) => {
    if (!validSchoolIds.has(f.schoolId)) return false;
    if (!validFacilityIds.has(f.facilityId)) return false;
    if (!isWithinDateRange(f.dateReported, filters.dateRange)) return false;
    return true;
  });

  // Filter maintenance requests
  const scopedRequests = requests.filter((r) => {
    if (!validSchoolIds.has(r.schoolId)) return false;
    if (!validFacilityIds.has(r.facilityId)) return false;
    if (!isWithinDateRange(r.createdAt, filters.dateRange)) return false;
    if (userRole === 'maintenance' && r.assignedStaffId !== userSchoolId) {
      // Tech-specific scoping if requested
    }
    return true;
  });

  // 2. Centralized Facility Condition Summary
  let functional = 0;
  let needsRepair = 0;
  let nonFunctional = 0;
  let unknown = 0;
  let underMaintenance = 0;

  for (const fac of scopedFacilities) {
    const assessment = calculateFacilityRecoveryStatus(fac, scopedFindings, scopedRequests);
    switch (assessment.calculatedStatus) {
      case 'functional':
        functional++;
        break;
      case 'needs_repair':
        needsRepair++;
        break;
      case 'non_functional':
        nonFunctional++;
        break;
      case 'under_maintenance':
        underMaintenance++;
        break;
      case 'unknown':
      default:
        unknown++;
        break;
    }
  }

  const totalFacilities = scopedFacilities.length;
  const assessedFacilities = scopedFacilities.filter((f) => f.lastInspectionDate !== null).length;

  // Domain Rule: Exclude unknown and uninspected facilities from functional rate denominator
  const functionalDenominator = functional + needsRepair + nonFunctional + underMaintenance;
  const functionalRate =
    functionalDenominator > 0
      ? Math.round((functional / functionalDenominator) * 1000) / 10
      : null;

  const coverageRate =
    totalFacilities > 0 ? Math.round((assessedFacilities / totalFacilities) * 1000) / 10 : 0;

  const facilityCondition: FacilityConditionSummary = {
    functional,
    needsRepair,
    nonFunctional,
    unknown,
    underMaintenance,
    totalFacilities,
    assessedFacilities,
    functionalRate,
    coverageRate,
  };

  // 3. Maintenance Verification & Turnaround Performance
  // Domain Rule: Count requests that are NOT verified or resolved as open
  const openRequests = scopedRequests.filter(
    (r) => r.status !== 'verified' && r.status !== 'resolved'
  ).length;

  const completedPendingVerification = scopedRequests.filter(
    (r) => r.status === 'completed'
  ).length;

  const verifiedCount = scopedRequests.filter((r) => r.status === 'verified').length;
  const resolvedCount = scopedRequests.filter((r) => r.status === 'resolved').length;

  // Turnaround calculation: creation to verification
  let totalTurnaroundHours = 0;
  let verifiedRecordsCount = 0;

  for (const r of scopedRequests) {
    if (r.verificationDetails?.verifiedAt) {
      const createdTime = new Date(r.createdAt).getTime();
      const verifiedTime = new Date(r.verificationDetails.verifiedAt.replace(' ', 'T')).getTime();
      if (!isNaN(createdTime) && !isNaN(verifiedTime) && verifiedTime >= createdTime) {
        const diffDays = (verifiedTime - createdTime) / (1000 * 60 * 60 * 24);
        totalTurnaroundHours += diffDays;
        verifiedRecordsCount++;
      }
    }
  }

  const averageTurnaroundDays =
    verifiedRecordsCount > 0
      ? Math.round((totalTurnaroundHours / verifiedRecordsCount) * 10) / 10
      : null;

  const verificationPerformance: VerificationPerformanceSummary = {
    openRequests,
    completedPendingVerification,
    verifiedCount,
    resolvedCount,
    totalRequests: scopedRequests.length,
    averageTurnaroundDays,
    verifiedTurnaroundRecordsCount: verifiedRecordsCount,
  };

  // 4. Repeat Failure Patterns
  const repeatFailurePatterns = detectRepeatFailures(scopedFindings, scopedRequests);

  // 5. Schools Requiring Attention
  const schoolsRequiringAttention: SchoolAttentionSummary[] = [];

  for (const school of scopedSchools) {
    const schoolFacs = scopedFacilities.filter((f) => f.schoolId === school.id);
    let sNonFunctional = 0;
    let sNeedsRepair = 0;
    let sUninspected = 0;

    for (const fac of schoolFacs) {
      const assessment = calculateFacilityRecoveryStatus(fac, scopedFindings, scopedRequests);
      if (assessment.calculatedStatus === 'non_functional') sNonFunctional++;
      else if (assessment.calculatedStatus === 'needs_repair') sNeedsRepair++;
      else if (assessment.calculatedStatus === 'unknown') sUninspected++;
    }

    const sOpenTickets = scopedRequests.filter(
      (r) => r.schoolId === school.id && r.status !== 'resolved' && r.status !== 'verified'
    ).length;

    const sRepeatDefects = repeatFailurePatterns.filter(
      (p) => p.schoolId === school.id
    ).length;

    const urgencyScore =
      sNonFunctional * 5 + sOpenTickets * 3 + sRepeatDefects * 4 + sNeedsRepair * 2 + sUninspected * 1;

    let attentionReason = 'Operating nominally';
    if (sNonFunctional > 0) {
      attentionReason = `${sNonFunctional} critical non-functional facility outage(s)`;
    } else if (sRepeatDefects > 0) {
      attentionReason = `${sRepeatDefects} repeat failure pattern(s) flagged`;
    } else if (sOpenTickets > 0) {
      attentionReason = `${sOpenTickets} open maintenance work order(s) pending`;
    } else if (sNeedsRepair > 0) {
      attentionReason = `${sNeedsRepair} facility asset(s) requiring repair`;
    } else if (sUninspected > 0) {
      attentionReason = `${sUninspected} uninspected facility asset(s)`;
    }

    if (urgencyScore > 0 || isSchoolAdmin) {
      schoolsRequiringAttention.push({
        schoolId: school.id,
        schoolName: school.name,
        district: school.district,
        studentCount: school.studentCount,
        totalFacilities: schoolFacs.length,
        nonFunctionalCount: sNonFunctional,
        needsRepairCount: sNeedsRepair,
        uninspectedCount: sUninspected,
        openTicketsCount: sOpenTickets,
        repeatDefectsCount: sRepeatDefects,
        urgencyScore,
        attentionReason,
      });
    }
  }

  // Sort schools requiring attention by urgency score descending
  schoolsRequiringAttention.sort((a, b) => b.urgencyScore - a.urgencyScore);

  // 6. Activity Trends over time (monthly aggregation)
  const monthMap = new Map<string, { inspections: number; findings: number }>();

  // Collect monthly audit activity
  for (const insp of scopedInspections) {
    const label = insp.inspectionDate.slice(0, 7); // YYYY-MM
    const current = monthMap.get(label) || { inspections: 0, findings: 0 };
    current.inspections++;
    monthMap.set(label, current);
  }

  // Collect monthly findings
  for (const find of scopedFindings) {
    const label = find.dateReported.slice(0, 7);
    const current = monthMap.get(label) || { inspections: 0, findings: 0 };
    current.findings++;
    monthMap.set(label, current);
  }

  const sortedMonths = Array.from(monthMap.keys()).sort();
  const activityTrends: InspectionActivityTrendPoint[] = sortedMonths.map((m) => {
    const data = monthMap.get(m)!;
    // Format "2026-11" -> "Nov 2026"
    const [year, month] = m.split('-');
    const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const label = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return {
      periodLabel: label,
      inspectionsCount: data.inspections,
      findingsCount: data.findings,
    };
  });

  // 7. Maintenance Status Distribution
  const maintenanceStatusDistribution: MaintenanceStatusDistribution[] = [
    { status: 'Open', count: scopedRequests.filter((r) => r.status === 'open').length, color: '#292F2B' },
    { status: 'Assigned', count: scopedRequests.filter((r) => r.status === 'assigned').length, color: '#3B82F6' },
    { status: 'Acknowledged', count: scopedRequests.filter((r) => r.status === 'acknowledged').length, color: '#6366F1' },
    { status: 'In Progress', count: scopedRequests.filter((r) => r.status === 'in_progress').length, color: '#D97706' },
    { status: 'Completed (Pending Verify)', count: completedPendingVerification, color: '#8B5CF6' },
    { status: 'Verified', count: verifiedCount, color: '#0D9488' },
    { status: 'Resolved', count: resolvedCount, color: '#315D4B' },
  ].filter((item) => item.count > 0);

  // Period label
  const reportingPeriodLabel =
    filters.dateRange === '30_DAYS'
      ? 'Past 30 Days'
      : filters.dateRange === '90_DAYS'
      ? 'Past 90 Days'
      : filters.dateRange === 'THIS_YEAR'
      ? `Calendar Year ${new Date().getFullYear()}`
      : 'All Recorded Time';

  const totalStudentsMonitored = scopedSchools.reduce((acc, s) => acc + (s.studentCount || 0), 0);

  return {
    filters,
    reportingPeriodLabel,
    totalSchools: scopedSchools.length,
    totalStudentsMonitored,
    facilityCondition,
    verificationPerformance,
    schoolsRequiringAttention,
    repeatFailurePatterns,
    activityTrends,
    maintenanceStatusDistribution,
    userRole,
    isScopedToSingleSchool: isSchoolAdmin || effectiveSchoolId !== 'ALL',
    schoolName: isSchoolAdmin && userSchoolId ? schools.find((s) => s.id === userSchoolId)?.name : undefined,
  };
}
