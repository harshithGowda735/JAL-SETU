import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { canTransitionStatus, isActiveMaintenanceStatus } from '../src/features/maintenance/statusLifecycle.ts';
import { calculateFacilityRecoveryStatus } from '../src/features/maintenance/facilityRecovery.ts';
import { detectRepeatFailures } from '../src/features/maintenance/repeatFailures.ts';
import { calculateImpactMetrics } from '../src/features/reports/metrics.ts';
import { evaluateChecklistOutcome, extractFindingsFromInspection } from '../src/features/inspections/checklists.ts';
import type { SchoolRecord } from '../src/features/schools/types.ts';
import type { FacilityRecord } from '../src/features/facilities/types.ts';
import type { InspectionRecord, InspectionFinding, ChecklistResponse } from '../src/features/inspections/types.ts';
import type { MaintenanceRequest } from '../src/features/maintenance/types.ts';

describe('Phase 8.1 — End-to-End Workflow & Integration Audit', () => {

  // 1. Finding-to-maintenance conversion
  test('Inspection failure generates structured finding with immutable checklist reference', () => {
    const rawResponses = {
      dw_water_available: 'no' as const,
      dw_dispenser_functional: 'yes' as const,
      dw_area_accessible: 'yes' as const,
      dw_visible_damage: 'no' as const,
    };

    const { outcome, reason } = evaluateChecklistOutcome('drinking_water', rawResponses);
    assert.equal(outcome, 'non_functional');
    assert.match(reason, /critical/i);

    const mockInspection: InspectionRecord = {
      id: 'insp-test-801',
      schoolId: 'sch-mnd-01',
      schoolName: 'Govt. Mandi High',
      facilityId: 'fac-dw-01',
      facilityName: 'Drinking Station East',
      facilityCode: 'DW-01',
      facilityType: 'drinking_water',
      inspectorId: 'user-insp-1',
      inspectorName: 'Priya Sundaram',
      inspectorRole: 'inspector',
      inspectionDate: '2026-11-28',
      inspectionTime: '10:00',
      responses: rawResponses,
      outcomeStatus: outcome,
      statusReason: reason,
      createdAt: '2026-11-28T10:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
      photos: [],
    };

    const findings = extractFindingsFromInspection(mockInspection, {});
    assert.equal(findings.length, 1);
    assert.equal(findings[0].questionId, 'dw_water_available');
    assert.equal(findings[0].severity, 'critical');
    assert.equal(findings[0].followUpStatus, 'open');
  });

  // 2. Duplicate work-order prevention
  test('Active maintenance status helper accurately distinguishes open vs closed work orders', () => {
    assert.equal(isActiveMaintenanceStatus('open'), true);
    assert.equal(isActiveMaintenanceStatus('assigned'), true);
    assert.equal(isActiveMaintenanceStatus('acknowledged'), true);
    assert.equal(isActiveMaintenanceStatus('in_progress'), true);
    assert.equal(isActiveMaintenanceStatus('completed'), true);
    assert.equal(isActiveMaintenanceStatus('verified'), true);
    assert.equal(isActiveMaintenanceStatus('resolved'), false);
  });

  // 3. Status lifecycle & invalid jump guards
  test('Enforces strict linear progression and blocks unauthorized jumps', () => {
    // Cannot jump from open directly to completed
    const openToCompleted = canTransitionStatus('open', 'completed', 'school_admin');
    assert.equal(openToCompleted.allowed, false);

    // Cannot jump from open directly to verified
    const openToVerified = canTransitionStatus('open', 'verified', 'school_admin');
    assert.equal(openToVerified.allowed, false);

    // Cannot jump from in_progress directly to resolved (must be verified first)
    const inProgressToResolved = canTransitionStatus('in_progress', 'resolved', 'school_admin');
    assert.equal(inProgressToResolved.allowed, false);

    // Completed CANNOT jump directly to resolved without verification
    const unverifiedResolution = canTransitionStatus('completed', 'resolved', 'school_admin');
    assert.equal(unverifiedResolution.allowed, false);
    assert.match(unverifiedResolution.reason || '', /must be verified by an administrator/i);
  });

  // 4. Role action-level security guards
  test('Technicians and inspectors cannot verify or resolve their own work', () => {
    const techVerify = canTransitionStatus('completed', 'verified', 'maintenance');
    assert.equal(techVerify.allowed, false);
    assert.match(techVerify.reason || '', /cannot verify or close their own repair work/i);

    const techResolve = canTransitionStatus('verified', 'resolved', 'maintenance');
    assert.equal(techResolve.allowed, false);

    const inspVerify = canTransitionStatus('completed', 'verified', 'inspector');
    assert.equal(inspVerify.allowed, false);

    // Admins are authorized
    const adminVerify = canTransitionStatus('completed', 'verified', 'school_admin');
    assert.equal(adminVerify.allowed, true);

    const orgAdminResolve = canTransitionStatus('verified', 'resolved', 'org_admin');
    assert.equal(orgAdminResolve.allowed, true);
  });

  // 5. Rework cycle on rejection
  test('Admins can reject completed repairs and send them back to in_progress for rework', () => {
    const rejectForRework = canTransitionStatus('completed', 'in_progress', 'school_admin');
    assert.equal(rejectForRework.allowed, true);
  });

  // 6. Multi-finding facility recovery logic
  test('Centralized recovery engine enforces non_functional status if ANY critical defect remains', () => {
    const baseFacility: FacilityRecord = {
      id: 'fac-multi-01',
      schoolId: 'sch-01',
      name: 'Toilets Block A',
      code: 'TB-01',
      type: 'toilet',
      location: 'Block A',
      status: 'non_functional',
      dateRegistered: '2026-01-01',
      lastInspectionDate: '2026-11-20',
    };

    const findings: InspectionFinding[] = [
      {
        id: 'find-resolved',
        inspectionId: 'insp-01',
        schoolId: 'sch-01',
        facilityId: 'fac-multi-01',
        facilityName: 'Toilets Block A',
        facilityType: 'toilet',
        checklistQuestionId: 'tl_door_latches',
        checklistQuestionText: 'Latches functional?',
        severity: 'medium',
        dateReported: '2026-11-20',
        status: 'resolved',
        followUpStatus: 'resolved',
      },
      {
        id: 'find-critical-active',
        inspectionId: 'insp-01',
        schoolId: 'sch-01',
        facilityId: 'fac-multi-01',
        facilityName: 'Toilets Block A',
        facilityType: 'toilet',
        checklistQuestionId: 'tl_water_supply',
        checklistQuestionText: 'Running water available inside stall?',
        severity: 'critical',
        dateReported: '2026-11-20',
        status: 'open',
        followUpStatus: 'open',
      },
    ];

    const assessment = calculateFacilityRecoveryStatus(baseFacility, findings, []);
    assert.equal(assessment.calculatedStatus, 'non_functional');
    assert.equal(assessment.hasUnresolvedCritical, true);
    assert.equal(assessment.unresolvedCriticalCount, 1);
  });

  // 7. Completed but unverified repair leaves facility in needs_repair
  test('Completed repairs pending administrator verification do NOT count as restored functionality', () => {
    const baseFacility: FacilityRecord = {
      id: 'fac-pipe-01',
      schoolId: 'sch-01',
      name: 'Handwash Unit',
      code: 'HW-01',
      type: 'handwashing',
      location: 'Yard',
      status: 'under_maintenance',
      dateRegistered: '2026-01-01',
      lastInspectionDate: '2026-11-20',
    };

    const requests: MaintenanceRequest[] = [
      {
        id: 'req-pending-verify',
        schoolId: 'sch-01',
        facilityId: 'fac-pipe-01',
        facilityName: 'Handwash Unit',
        facilityType: 'handwashing',
        title: 'Replace tap washer',
        description: 'Leaking tap',
        priority: 'medium',
        createdBy: 'Admin',
        createdAt: '2026-11-20T10:00:00Z',
        status: 'completed', // Completed by plumber, not yet verified by admin
        workUpdates: [],
      },
    ];

    const assessment = calculateFacilityRecoveryStatus(baseFacility, [], requests);
    assert.equal(assessment.calculatedStatus, 'needs_repair');
    assert.match(assessment.reason, /pending administrator verification/i);
  });

  // 8. Repeat failure pattern detection
  test('Historical pattern detector accurately flags chronic failure questions across audits', () => {
    const recurringFindings: InspectionFinding[] = [
      {
        id: 'find-1',
        inspectionId: 'insp-01',
        schoolId: 'sch-01',
        facilityId: 'fac-water-01',
        facilityName: 'Drinking Unit #1',
        facilityType: 'drinking_water',
        questionId: 'dw_flow_rate',
        questionText: 'Is water flow adequate?',
        severity: 'high',
        dateReported: '2026-10-15',
        status: 'resolved',
      },
      {
        id: 'find-2',
        inspectionId: 'insp-02',
        schoolId: 'sch-01',
        facilityId: 'fac-water-01',
        facilityName: 'Drinking Unit #1',
        facilityType: 'drinking_water',
        questionId: 'dw_flow_rate',
        questionText: 'Is water flow adequate?',
        severity: 'high',
        dateReported: '2026-11-15',
        status: 'open',
      },
    ];

    const patterns = detectRepeatFailures(recurringFindings, []);
    assert.equal(patterns.length, 1);
    assert.equal(patterns[0].facilityId, 'fac-water-01');
    assert.equal(patterns[0].occurrenceCount, 2);
    assert.equal(patterns[0].questionId, 'dw_flow_rate');
  });

  // 9. Membership scoping for School Admin
  test('Reports engine enforces single-campus scoping for school_admin', () => {
    const schools: SchoolRecord[] = [
      {
        id: 'sch-target',
        name: 'Govt. Mandi High',
        code: 'SCH-MND',
        district: 'Mandi',
        address: 'Mandi',
        contactPerson: 'Headmaster',
        contactEmail: 'hm@mandi.edu',
        studentCount: 350,
        facilityCount: 8,
        functionalFacilityCount: 8,
        status: 'functional',
        lastInspectionDate: '2026-11-20',
        openTicketsCount: 0,
      },
      {
        id: 'sch-other',
        name: 'Govt. Solan High',
        code: 'SCH-SLN',
        district: 'Solan',
        address: 'Solan',
        contactPerson: 'Headmaster',
        contactEmail: 'hm@solan.edu',
        studentCount: 400,
        facilityCount: 6,
        functionalFacilityCount: 6,
        status: 'functional',
        lastInspectionDate: '2026-11-20',
        openTicketsCount: 0,
      },
    ];

    const facilities: FacilityRecord[] = [
      {
        id: 'fac-mnd-1',
        schoolId: 'sch-target',
        name: 'Mandi Tap 1',
        code: 'MT-01',
        type: 'drinking_water',
        location: 'Ground Floor',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
      {
        id: 'fac-sln-1',
        schoolId: 'sch-other',
        name: 'Solan Tap 1',
        code: 'ST-01',
        type: 'drinking_water',
        location: 'Ground Floor',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
    ];

    const report = calculateImpactMetrics({
      schools,
      facilities,
      inspections: [],
      findings: [],
      requests: [],
      filters: { schoolId: 'ALL', district: 'ALL', facilityCategory: 'ALL', dateRange: 'ALL' },
      userRole: 'school_admin',
      userSchoolId: 'sch-target',
    });

    assert.equal(report.isScopedToSingleSchool, true);
    assert.equal(report.totalSchools, 1);
    assert.equal(report.totalStudentsMonitored, 350);
    assert.equal(report.facilityCondition.totalFacilities, 1);
  });
});
