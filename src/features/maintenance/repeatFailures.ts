import type { InspectionFinding } from '@/features/inspections/types';
import type { MaintenanceRequest, RepeatFailurePattern } from './types';

/**
 * Historical pattern detector that identifies facilities with repeat failures
 * involving the same checklist question or operational deficiency.
 *
 * NOTE: This is strictly historical pattern detection from verified audit records.
 * It does NOT claim predictive AI or failure forecasting.
 */
export function detectRepeatFailures(
  allFindings: InspectionFinding[],
  allRequests: MaintenanceRequest[]
): RepeatFailurePattern[] {
  // Group findings by facilityId + questionId
  const groups: Record<string, InspectionFinding[]> = {};

  for (const f of allFindings) {
    const key = `${f.facilityId}:::${f.questionId}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(f);
  }

  const patterns: RepeatFailurePattern[] = [];

  for (const [, findingsList] of Object.entries(groups)) {
    // Defect flagged 2 or more times historically
    if (findingsList.length >= 2) {
      const first = findingsList[0];
      const dates = Array.from(new Set(findingsList.map((f) => f.dateReported))).sort(
        (a, b) => new Date(b).getTime() - new Date(a).getTime()
      );

      // Check if an active maintenance request exists for this facility and question
      const activeReq = allRequests.find(
        (r) =>
          r.facilityId === first.facilityId &&
          (findingsList.some((f) => f.id === r.findingId) ||
            r.title.toLowerCase().includes(first.questionText.toLowerCase().slice(0, 15))) &&
          r.status !== 'resolved'
      );

      patterns.push({
        id: `repeat-${first.facilityId}-${first.questionId}`,
        facilityId: first.facilityId,
        facilityName: first.facilityName,
        facilityCode: first.facilityCode,
        facilityType: first.facilityType,
        schoolId: first.schoolId,
        schoolName: first.schoolName,
        questionId: first.questionId,
        questionText: first.questionText,
        severity: first.severity,
        occurrenceCount: findingsList.length,
        datesReported: dates,
        currentMaintenanceStatus: activeReq ? activeReq.status : 'no_active_request',
        activeRequestId: activeReq?.id,
      });
    }
  }

  // Sort by highest occurrence count first, then by critical severity
  return patterns.sort((a, b) => {
    if (b.occurrenceCount !== a.occurrenceCount) {
      return b.occurrenceCount - a.occurrenceCount;
    }
    if (a.severity === 'critical' && b.severity !== 'critical') return -1;
    if (b.severity === 'critical' && a.severity !== 'critical') return 1;
    return 0;
  });
}
