import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { canTransitionStatus } from '../src/features/maintenance/statusLifecycle.ts';
import { calculateFacilityRecoveryStatus } from '../src/features/maintenance/facilityRecovery.ts';
import { detectRepeatFailures } from '../src/features/maintenance/repeatFailures.ts';
import type { FacilityRecord } from '../src/features/facilities/types.ts';
import type { InspectionFinding } from '../src/features/inspections/types.ts';
import type { MaintenanceRequest } from '../src/features/maintenance/types.ts';

describe('Phase 6.2 — Repair Verification & Role Permission Guards', () => {
  test('Maintenance technicians must NOT verify or resolve their own work', () => {
    const verifyAttempt = canTransitionStatus('completed', 'verified', 'maintenance');
    assert.equal(verifyAttempt.allowed, false);
    assert.match(verifyAttempt.reason || '', /cannot verify or close their own repair work/i);

    const resolveAttempt = canTransitionStatus('verified', 'resolved', 'maintenance');
    assert.equal(resolveAttempt.allowed, false);
    assert.match(resolveAttempt.reason || '', /cannot verify or close their own repair work/i);
  });

  test('Inspectors must NOT independently verify or resolve repair work', () => {
    const verifyAttempt = canTransitionStatus('completed', 'verified', 'inspector');
    assert.equal(verifyAttempt.allowed, false);
    assert.match(verifyAttempt.reason || '', /cannot verify or close their own repair work/i);
  });

  test('School Admins and Org Admins CAN verify completed repairs', () => {
    const schoolAdminVerify = canTransitionStatus('completed', 'verified', 'school_admin');
    assert.equal(schoolAdminVerify.allowed, true);

    const orgAdminVerify = canTransitionStatus('completed', 'verified', 'org_admin');
    assert.equal(orgAdminVerify.allowed, true);
  });

  test('Admins CAN reject completed repairs and send back for rework', () => {
    const reworkTransition = canTransitionStatus('completed', 'in_progress', 'school_admin');
    assert.equal(reworkTransition.allowed, true);
  });

  test('Unverified completed repairs CANNOT jump directly to resolved', () => {
    const invalidJump = canTransitionStatus('completed', 'resolved', 'school_admin');
    assert.equal(invalidJump.allowed, false);
    assert.match(invalidJump.reason || '', /must be verified by an administrator before resolution/i);
  });
});

describe('Phase 6.2 — Facility Recovery Calculation Logic', () => {
  const mockBaseFacility: FacilityRecord = {
    id: 'fac-test-01',
    schoolId: 'sch-mnd-01',
    name: 'Main Handwashing Station',
    code: 'HW-01',
    type: 'handwashing',
    location: 'North Block',
    status: 'non_functional',
    lastInspectionDate: '2026-11-26',
    createdAt: '2026-11-20T10:00:00Z',
    updatedAt: '2026-11-26T14:30:00Z',
  };

  test('Uninspected facilities remain UNKNOWN', () => {
    const uninspected = { ...mockBaseFacility, lastInspectionDate: null };
    const assessment = calculateFacilityRecoveryStatus(uninspected, [], []);
    assert.equal(assessment.calculatedStatus, 'unknown');
    assert.equal(assessment.isUninspected, true);
  });

  test('Resolving one request does NOT make a facility functional if another critical failure remains', () => {
    const findings: InspectionFinding[] = [
      {
        id: 'find-01',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_water_available',
        questionText: 'Is water available?',
        description: 'No water supply',
        severity: 'critical',
        dateReported: '2026-11-26',
        followUpStatus: 'resolved', // Replaced valve
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
      {
        id: 'find-02',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_station_functional',
        questionText: 'Is station functional?',
        description: 'Trough cracked and draining onto floor',
        severity: 'critical',
        dateReported: '2026-11-26',
        followUpStatus: 'open', // Still broken!
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
    ];

    const assessment = calculateFacilityRecoveryStatus(mockBaseFacility, findings, []);
    assert.equal(assessment.calculatedStatus, 'non_functional');
    assert.equal(assessment.hasUnresolvedCritical, true);
    assert.equal(assessment.unresolvedCriticalCount, 1);
  });

  test('Resolving critical failures leaves facility in NEEDS_REPAIR if non-critical issues remain', () => {
    const findings: InspectionFinding[] = [
      {
        id: 'find-01',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_water_available',
        questionText: 'Is water available?',
        description: 'Fixed',
        severity: 'critical',
        dateReported: '2026-11-26',
        followUpStatus: 'resolved',
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
      {
        id: 'find-02',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_soap_available',
        questionText: 'Is soap available?',
        description: 'Missing soap dispenser',
        severity: 'high',
        dateReported: '2026-11-26',
        followUpStatus: 'under_review',
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
    ];

    const assessment = calculateFacilityRecoveryStatus(mockBaseFacility, findings, []);
    assert.equal(assessment.calculatedStatus, 'needs_repair');
    assert.equal(assessment.hasUnresolvedCritical, false);
    assert.equal(assessment.unresolvedNonCriticalCount, 1);
  });

  test('Completed but UNVERIFIED repairs do NOT count as restored functionality', () => {
    const mockRequest: MaintenanceRequest = {
      id: 'req-01',
      schoolId: 'sch-mnd-01',
      schoolName: 'Govt. Mandi',
      facilityId: 'fac-test-01',
      facilityName: 'Main Handwashing Station',
      facilityCode: 'HW-01',
      facilityType: 'handwashing',
      title: 'Fix Basin',
      description: 'Done by tech',
      priority: 'high',
      status: 'completed', // Not yet verified by admin!
      createdBy: { id: 'u1', name: 'Admin', role: 'school_admin' },
      workUpdates: [],
      createdAt: '2026-11-26T10:00:00Z',
      updatedAt: '2026-11-26T16:00:00Z',
    };

    const assessment = calculateFacilityRecoveryStatus(mockBaseFacility, [], [mockRequest]);
    assert.equal(assessment.calculatedStatus, 'needs_repair');
    assert.match(assessment.reason, /pending administrator verification sign-off/i);
  });

  test('Facility safely recovers to FUNCTIONAL when all findings are resolved and zero unverified requests remain', () => {
    const findings: InspectionFinding[] = [
      {
        id: 'find-01',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_water_available',
        questionText: 'Is water available?',
        description: 'All good',
        severity: 'critical',
        dateReported: '2026-11-26',
        followUpStatus: 'resolved',
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
    ];

    const resolvedRequest: MaintenanceRequest = {
      id: 'req-01',
      findingId: 'find-01',
      schoolId: 'sch-mnd-01',
      schoolName: 'Govt. Mandi',
      facilityId: 'fac-test-01',
      facilityName: 'Main Handwashing Station',
      facilityCode: 'HW-01',
      facilityType: 'handwashing',
      title: 'Fix Basin',
      description: 'Completed and verified',
      priority: 'critical',
      status: 'resolved',
      createdBy: { id: 'u1', name: 'Admin', role: 'school_admin' },
      workUpdates: [],
      createdAt: '2026-11-26T10:00:00Z',
      updatedAt: '2026-11-26T16:00:00Z',
    };

    const assessment = calculateFacilityRecoveryStatus(mockBaseFacility, findings, [resolvedRequest]);
    assert.equal(assessment.calculatedStatus, 'functional');
    assert.equal(assessment.hasUnresolvedCritical, false);
    assert.equal(assessment.unresolvedCriticalCount, 0);
  });
});

describe('Phase 6.2 — Repeat Failure Pattern Detection', () => {
  test('Identifies recurring defects on identical checklist questions across audits', () => {
    const findings: InspectionFinding[] = [
      {
        id: 'find-01',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_water_available',
        questionText: 'Is water available?',
        description: 'Failed in Nov',
        severity: 'critical',
        dateReported: '2026-11-26',
        followUpStatus: 'open',
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
      {
        id: 'find-02',
        inspectionId: 'insp-old',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_water_available',
        questionText: 'Is water available?',
        description: 'Failed in Oct',
        severity: 'critical',
        dateReported: '2026-10-14',
        followUpStatus: 'resolved',
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
      {
        id: 'find-03',
        inspectionId: 'insp-01',
        schoolId: 'sch-mnd-01',
        schoolName: 'Govt. Mandi',
        facilityId: 'fac-test-01',
        facilityName: 'Main Handwashing Station',
        facilityCode: 'HW-01',
        facilityType: 'handwashing',
        questionId: 'hw_soap_available',
        questionText: 'Is soap available?',
        description: 'One-off soap missing',
        severity: 'high',
        dateReported: '2026-11-26',
        followUpStatus: 'open',
        inspectorName: 'Priya',
        inspectorRole: 'inspector',
        photos: [],
      },
    ];

    const patterns = detectRepeatFailures(findings, []);
    assert.equal(patterns.length, 1);
    assert.equal(patterns[0].facilityId, 'fac-test-01');
    assert.equal(patterns[0].questionId, 'hw_water_available');
    assert.equal(patterns[0].occurrenceCount, 2);
    assert.deepEqual(patterns[0].datesReported, ['2026-11-26', '2026-10-14']);
  });
});
