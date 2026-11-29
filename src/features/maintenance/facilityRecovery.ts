import type { FacilityRecord } from '@/features/facilities/types';
import type { InspectionFinding } from '@/features/inspections/types';
import type { MaintenanceRequest, FacilityRecoveryAssessment } from './types';

/**
 * Calculates a facility's true operational status across all relevant inspection findings
 * and active maintenance work orders.
 *
 * DOMAIN RULES (Phase 6.2):
 * 1. Resolving one maintenance request must NOT blindly set a facility to 'functional'.
 * 2. If ANY unresolved critical failure remains -> status must remain 'non_functional'.
 * 3. If unresolved non-critical issues remain -> status must be 'needs_repair'.
 * 4. Completed but UNVERIFIED repairs do NOT count as restored functionality.
 * 5. Facilities that have never been audited remain 'unknown' (Uninspected).
 * 6. Only when all findings are resolved and zero unverified repairs remain does it recover to 'functional'.
 */
export function calculateFacilityRecoveryStatus(
  facility: FacilityRecord,
  allFindings: InspectionFinding[],
  allRequests: MaintenanceRequest[]
): FacilityRecoveryAssessment {
  // 1. Check if uninspected
  if (!facility.lastInspectionDate) {
    return {
      facilityId: facility.id,
      calculatedStatus: 'unknown',
      reason: 'Facility has never completed a verified baseline inspection audit.',
      hasUnresolvedCritical: false,
      unresolvedCriticalCount: 0,
      unresolvedNonCriticalCount: 0,
      activeMaintenanceCount: 0,
      isUninspected: true,
    };
  }

  // 2. Filter findings & requests associated with this facility
  const facilityFindings = allFindings.filter((f) => f.facilityId === facility.id);
  const facilityRequests = allRequests.filter((r) => r.facilityId === facility.id);

  // Active / unresolved findings (status !== 'resolved')
  const unresolvedFindings = facilityFindings.filter((f) => f.followUpStatus !== 'resolved');

  // Active manual requests (created directly without a finding link)
  const activeManualRequests = facilityRequests.filter(
    (r) => !r.findingId && r.status !== 'resolved'
  );

  // Critical issues count
  const unresolvedCriticalFindings = unresolvedFindings.filter((f) => f.severity === 'critical');
  const criticalManualRequests = activeManualRequests.filter((r) => r.priority === 'critical');
  const totalCritical = unresolvedCriticalFindings.length + criticalManualRequests.length;

  // Non-critical issues count
  const unresolvedNonCritical = unresolvedFindings.filter((f) => f.severity !== 'critical');
  const nonCriticalManualRequests = activeManualRequests.filter((r) => r.priority !== 'critical');
  const totalNonCritical = unresolvedNonCritical.length + nonCriticalManualRequests.length;

  const activeMaintenanceCount = facilityRequests.filter((r) => r.status !== 'resolved').length;

  // RULE 1: If ANY unresolved critical deficiency exists -> must be NON_FUNCTIONAL
  if (totalCritical > 0) {
    const criticalDesc =
      unresolvedCriticalFindings[0]?.questionText ||
      criticalManualRequests[0]?.title ||
      'Critical operational defect';
    return {
      facilityId: facility.id,
      calculatedStatus: 'non_functional',
      reason: `Blocked from functional recovery: ${totalCritical} unresolved critical failure(s) active (${criticalDesc}).`,
      hasUnresolvedCritical: true,
      unresolvedCriticalCount: totalCritical,
      unresolvedNonCriticalCount: totalNonCritical,
      activeMaintenanceCount,
      isUninspected: false,
    };
  }

  // RULE 2: Completed but unverified repairs do NOT restore functionality
  const pendingVerificationRequests = facilityRequests.filter((r) => r.status === 'completed');
  if (pendingVerificationRequests.length > 0) {
    return {
      facilityId: facility.id,
      calculatedStatus: 'needs_repair',
      reason: `Technician repair completed but pending administrator verification sign-off (${pendingVerificationRequests[0].id}).`,
      hasUnresolvedCritical: false,
      unresolvedCriticalCount: 0,
      unresolvedNonCriticalCount: totalNonCritical,
      activeMaintenanceCount,
      isUninspected: false,
    };
  }

  // RULE 3: If ANY non-critical deficiency exists -> NEEDS_REPAIR
  if (totalNonCritical > 0) {
    const issueDesc =
      unresolvedNonCritical[0]?.questionText ||
      nonCriticalManualRequests[0]?.title ||
      'Maintenance deficiency';
    return {
      facilityId: facility.id,
      calculatedStatus: 'needs_repair',
      reason: `Non-critical deficiencies remain active: ${totalNonCritical} item(s) pending maintenance (${issueDesc}).`,
      hasUnresolvedCritical: false,
      unresolvedCriticalCount: 0,
      unresolvedNonCriticalCount: totalNonCritical,
      activeMaintenanceCount,
      isUninspected: false,
    };
  }

  // RULE 4: Active on-site repairs in progress
  const inProgressRequests = facilityRequests.filter((r) => r.status === 'in_progress');
  if (inProgressRequests.length > 0) {
    return {
      facilityId: facility.id,
      calculatedStatus: 'under_maintenance',
      reason: `Active on-site repair operations underway: ${inProgressRequests[0].title}.`,
      hasUnresolvedCritical: false,
      unresolvedCriticalCount: 0,
      unresolvedNonCriticalCount: 0,
      activeMaintenanceCount,
      isUninspected: false,
    };
  }

  // RULE 5: All operational criteria passed and zero active issues -> FUNCTIONAL
  return {
    facilityId: facility.id,
    calculatedStatus: 'functional',
    reason: 'All checklist operational criteria verified. Zero active failure findings or unverified maintenance tickets.',
    hasUnresolvedCritical: false,
    unresolvedCriticalCount: 0,
    unresolvedNonCriticalCount: 0,
    activeMaintenanceCount,
    isUninspected: false,
  };
}
