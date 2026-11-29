import type { FacilityType, FacilityStatus } from '@/types';
import type { ChecklistQuestion, ChecklistResponse, InspectionFinding, InspectionRecord, FollowUpStatus } from './types';

/**
 * CATEGORY-SPECIFIC CHECKLIST QUESTIONS
 * Standardized per UNICEF/WHO WASH in Schools inspection criteria with deterministic severity levels.
 */
export const CATEGORY_CHECKLISTS: Record<FacilityType, ChecklistQuestion[]> = {
  drinking_water: [
    {
      id: 'dw_water_available',
      text: 'Is water available at the tap or point right now?',
      guidance: 'Turn on the tap/fountain. Water must flow steadily.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'dw_dispenser_functional',
      text: 'Is the tap or dispensing mechanism fully functional?',
      guidance: 'Handle, push button, or spout operates smoothly without sticking or major resistance.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'dw_area_accessible',
      text: 'Is the surrounding area safe and accessible to students?',
      guidance: 'No steep obstruction, mud barrier, locked gating, or hazardous tripping debris.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'dw_visible_damage',
      text: 'Is there visible physical damage or leaking water?',
      guidance: 'Check pipes, basin edges, nozzles, and structural mounting for breaks or constant leaks.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'yes', // 'Yes' means damage exists
      allowNA: false,
    },
  ],

  handwashing: [
    {
      id: 'hw_water_available',
      text: 'Is water available at the handwashing station?',
      guidance: 'Adequate flow from faucets or trough for hand cleaning.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'hw_soap_available',
      text: 'Is soap or cleaning agent available at the station?',
      guidance: 'Liquid soap dispenser filled or fresh soap bar present.',
      isCritical: false,
      severity: 'high',
      failingResponse: 'no',
      allowNA: true,
    },
    {
      id: 'hw_station_functional',
      text: 'Is the handwashing station structurally functional?',
      guidance: 'Basin drains properly, taps close securely, no stagnant water pooling.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'hw_station_accessible',
      text: 'Is the station easily accessible to all student age groups?',
      guidance: 'Height and path allow unassisted access for young students and students with disabilities.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'hw_area_clean',
      text: 'Is the surrounding area reasonably clean and hygienic?',
      guidance: 'Drainage clear of food scraps, paper, standing mud, or bio-hazards.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'no',
      allowNA: false,
    },
  ],

  toilet: [
    {
      id: 'tl_toilet_functional',
      text: 'Is the toilet or latrine facility functional and usable?',
      guidance: 'Pans/seats clear, doors have operational privacy locks, waste flushes away.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'tl_water_available',
      text: 'Is water available inside or immediately adjacent to the toilet?',
      guidance: 'For flushing, anal cleansing, and sanitation hygiene.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'tl_facility_clean',
      text: 'Is the facility reasonably clean and maintained?',
      guidance: 'Free from severe fouling, standing sewage, or foul stagnant odors.',
      isCritical: false,
      severity: 'high',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'tl_accessible',
      text: 'Is the facility accessible without physical barriers?',
      guidance: 'Clear pathway, not locked during school hours, adequate ventilation & natural light.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'tl_visible_damage',
      text: 'Is there visible damage requiring attention?',
      guidance: 'Broken doors, missing latches, cracked pans, damaged plumbing pipes, or roof leaks.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'yes', // 'Yes' means damage exists
      allowNA: false,
    },
  ],

  water_tank: [
    {
      id: 'wt_water_available',
      text: 'Is water currently stored or available in the tank?',
      guidance: 'Check tank level indicator or sound tank to confirm sufficient buffer supply.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'wt_visible_damage',
      text: 'Is there visible damage, structural sagging or outer leakage?',
      guidance: 'Cracked plastic shell, rusting seams, leaking inlet/outlet joints, or overflowing valves.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'yes', // 'Yes' means damage exists
      allowNA: false,
    },
    {
      id: 'wt_maintenance_needed',
      text: 'Does the tank require scheduled maintenance or sediment flushing?',
      guidance: 'Overdue for tank wash, missing insect/dust lid mesh, or sediment buildup.',
      isCritical: false,
      severity: 'low',
      failingResponse: 'yes', // 'Yes' means maintenance needed
      allowNA: false,
    },
    {
      id: 'wt_area_accessible',
      text: 'Is the surrounding ladder, roof, or platform safely accessible for maintenance?',
      guidance: 'Secure inspection ladder, safe parapet, and unobstructed access valve.',
      isCritical: false,
      severity: 'medium',
      failingResponse: 'no',
      allowNA: false,
    },
  ],

  kitchen_water: [
    {
      id: 'kw_water_available',
      text: 'Is running water available at the kitchen preparation point?',
      guidance: 'Dedicated water supply for mid-day meal cooking and utensil cleaning.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
    {
      id: 'kw_tap_functional',
      text: 'Is the kitchen tap and drainage basin functional?',
      guidance: 'Smooth operation and grease-free drainage discharge.',
      isCritical: true,
      severity: 'critical',
      failingResponse: 'no',
      allowNA: false,
    },
  ],
};

/**
 * CONSERVATIVE STATUS EVALUATION RULES
 *
 * 1. NON_FUNCTIONAL: If ANY critical check fails -> 'non_functional'
 * 2. UNKNOWN: If any applicable question is answered with 'unknown', or required items missing -> 'unknown'
 * 3. NEEDS_REPAIR: If ANY non-critical check indicates damage/deficiency -> 'needs_repair'
 * 4. FUNCTIONAL: All applicable checks passed without failure -> 'functional'
 */
export function evaluateChecklistOutcome(
  type: FacilityType,
  responses: Record<string, ChecklistResponse>
): { outcome: FacilityStatus; reason: string } {
  const questions = CATEGORY_CHECKLISTS[type] || CATEGORY_CHECKLISTS.drinking_water;

  let hasUnknown = false;
  let criticalFailure: string | null = null;
  const nonCriticalIssues: string[] = [];

  for (const q of questions) {
    const resp = responses[q.id];

    if (!resp || resp === 'unknown') {
      hasUnknown = true;
      continue;
    }

    if (resp === 'na') {
      continue; // Non-applicable ignored
    }

    // Check if response matches the failing condition
    const isFailing = resp === q.failingResponse;

    if (isFailing) {
      if (q.isCritical) {
        criticalFailure = q.text;
      } else {
        nonCriticalIssues.push(q.text);
      }
    }
  }

  // 1. Critical Failure check takes precedence
  if (criticalFailure) {
    return {
      outcome: 'non_functional',
      reason: `Critical operational check failed: "${criticalFailure}"`,
    };
  }

  // 2. Unknown check
  if (hasUnknown) {
    return {
      outcome: 'unknown',
      reason: 'Inconclusive inspection: One or more checklist items have unknown status and require follow-up verification.',
    };
  }

  // 3. Non-critical issues
  if (nonCriticalIssues.length > 0) {
    return {
      outcome: 'needs_repair',
      reason: `${nonCriticalIssues.length} issue(s) identified requiring maintenance: ${nonCriticalIssues[0]}`,
    };
  }

  // 4. All passed
  return {
    outcome: 'functional',
    reason: 'All applicable operational criteria passed inspection verification.',
  };
}

/**
 * Extract structured findings from an inspection record.
 * Generates deterministic finding IDs: `find-${inspection.id}-${question.id}`
 * Avoids duplicates when an inspection is re-evaluated.
 */
export function extractFindingsFromInspection(
  inspection: InspectionRecord,
  statusOverrides: Record<string, FollowUpStatus> = {}
): InspectionFinding[] {
  const questions = CATEGORY_CHECKLISTS[inspection.facilityType] || CATEGORY_CHECKLISTS.drinking_water;
  const findings: InspectionFinding[] = [];

  for (const q of questions) {
    const resp = inspection.responses[q.id];
    if (!resp || resp === 'na' || resp === 'unknown') continue;

    const isFailing = resp === q.failingResponse;
    if (isFailing) {
      const findingId = `find-${inspection.id}-${q.id}`;
      findings.push({
        id: findingId,
        inspectionId: inspection.id,
        schoolId: inspection.schoolId,
        schoolName: inspection.schoolName,
        facilityId: inspection.facilityId,
        facilityName: inspection.facilityName,
        facilityCode: inspection.facilityCode,
        facilityType: inspection.facilityType,
        questionId: q.id,
        questionText: q.text,
        description: `Audit failure detected: ${q.text} (Recorded: ${resp.toUpperCase()}). ${q.guidance || ''}`,
        severity: q.severity,
        dateReported: inspection.inspectionDate,
        followUpStatus: statusOverrides[findingId] || 'open',
        inspectorName: inspection.inspectorName,
        inspectorRole: inspection.inspectorRole,
        observations: inspection.observations,
        photos: inspection.photos,
      });
    }
  }

  return findings;
}
