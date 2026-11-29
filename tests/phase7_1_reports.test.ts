import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { calculateImpactMetrics, isWithinDateRange } from '../src/features/reports/metrics.ts';
import type { SchoolRecord } from '../src/features/schools/types.ts';
import type { FacilityRecord } from '../src/features/facilities/types.ts';
import type { InspectionRecord, InspectionFinding } from '../src/features/inspections/types.ts';
import type { MaintenanceRequest } from '../src/features/maintenance/types.ts';
import type { ReportFilters } from '../src/features/reports/types.ts';

describe('Phase 7.1 — Impact & Report Metrics Engine', () => {
  const defaultFilters: ReportFilters = {
    schoolId: 'ALL',
    district: 'ALL',
    facilityCategory: 'ALL',
    dateRange: 'ALL',
  };

  test('Gracefully handles empty datasets without NaN or zero-division crashes', () => {
    const report = calculateImpactMetrics({
      schools: [],
      facilities: [],
      inspections: [],
      findings: [],
      requests: [],
      filters: defaultFilters,
      userRole: 'org_admin',
    });

    assert.equal(report.totalSchools, 0);
    assert.equal(report.totalStudentsMonitored, 0);
    assert.equal(report.facilityCondition.totalFacilities, 0);
    assert.equal(report.facilityCondition.functional, 0);
    assert.equal(report.facilityCondition.functionalRate, null);
    assert.equal(report.facilityCondition.coverageRate, 0);
    assert.equal(report.verificationPerformance.totalRequests, 0);
    assert.equal(report.verificationPerformance.verifiedCount, 0);
    assert.equal(report.verificationPerformance.averageTurnaroundDays, null);
    assert.equal(report.schoolsRequiringAttention.length, 0);
  });

  test('Functional facility rate excludes uninspected (unknown) facilities from denominator', () => {
    const mockSchools: SchoolRecord[] = [
      {
        id: 'sch-01',
        name: 'School Alpha',
        code: 'SCH-A',
        district: 'Mandya',
        studentCount: 300,
        contactPerson: 'Headmaster',
        contactPhone: '9876543210',
        contactEmail: 'alpha@school.edu',
        address: 'Main Road',
        registeredAt: '2026-01-01',
      },
    ];

    const mockFacilities: FacilityRecord[] = [
      // 2 functional facilities (inspected & clean)
      {
        id: 'fac-01',
        schoolId: 'sch-01',
        name: 'Drinking Point 1',
        code: 'DP-01',
        type: 'drinking_water',
        location: 'Ground Floor',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
      {
        id: 'fac-02',
        schoolId: 'sch-01',
        name: 'Toilet Block A',
        code: 'TB-01',
        type: 'toilet',
        location: 'Block A',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
      // 1 needs repair facility (inspected with active non-critical finding)
      {
        id: 'fac-03',
        schoolId: 'sch-01',
        name: 'Handwash Station',
        code: 'HW-01',
        type: 'handwashing',
        location: 'Courtyard',
        status: 'needs_repair',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
      // 1 UNINSPECTED facility (lastInspectionDate is null)
      {
        id: 'fac-04',
        schoolId: 'sch-01',
        name: 'Storage Tank B',
        code: 'ST-02',
        type: 'storage_tank',
        location: 'Rooftop',
        status: 'unknown',
        dateRegistered: '2026-01-01',
        lastInspectionDate: null,
      },
    ];

    const mockFindings: InspectionFinding[] = [
      {
        id: 'find-01',
        inspectionId: 'insp-01',
        schoolId: 'sch-01',
        facilityId: 'fac-03',
        facilityName: 'Handwash Station',
        facilityType: 'handwashing',
        checklistQuestionId: 'hw-soap',
        checklistQuestionText: 'Is soap available?',
        severity: 'medium',
        dateReported: '2026-11-20',
        status: 'open',
        notes: 'Soap dispenser empty',
      },
    ];

    const report = calculateImpactMetrics({
      schools: mockSchools,
      facilities: mockFacilities,
      inspections: [],
      findings: mockFindings,
      requests: [],
      filters: defaultFilters,
      userRole: 'org_admin',
    });

    // Total registered = 4
    assert.equal(report.facilityCondition.totalFacilities, 4);
    // Assessed facilities = 3 (fac-01, fac-02, fac-03)
    assert.equal(report.facilityCondition.assessedFacilities, 3);
    // Unknown = 1
    assert.equal(report.facilityCondition.unknown, 1);
    // Functional = 2
    assert.equal(report.facilityCondition.functional, 2);
    // Functional rate = 2 / 3 = 66.7% (NOT 2 / 4 = 50%)
    assert.equal(report.facilityCondition.functionalRate, 66.7);
    // Inspection coverage = 3 / 4 = 75%
    assert.equal(report.facilityCondition.coverageRate, 75);
  });

  test('Enforces strict school-level scoping for school_admin', () => {
    const mockSchools: SchoolRecord[] = [
      {
        id: 'sch-01',
        name: 'School Alpha',
        code: 'SCH-A',
        district: 'Mandya',
        studentCount: 300,
        contactPerson: 'Headmaster Alpha',
        contactPhone: '9876543210',
        contactEmail: 'alpha@school.edu',
        address: 'Alpha Road',
        registeredAt: '2026-01-01',
      },
      {
        id: 'sch-02',
        name: 'School Beta',
        code: 'SCH-B',
        district: 'Mysuru',
        studentCount: 500,
        contactPerson: 'Headmaster Beta',
        contactPhone: '9876543211',
        contactEmail: 'beta@school.edu',
        address: 'Beta Road',
        registeredAt: '2026-01-01',
      },
    ];

    const mockFacilities: FacilityRecord[] = [
      {
        id: 'fac-sch1',
        schoolId: 'sch-01',
        name: 'Alpha Water',
        code: 'A-W',
        type: 'drinking_water',
        location: 'Ground Floor',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
      {
        id: 'fac-sch2',
        schoolId: 'sch-02',
        name: 'Beta Water',
        code: 'B-W',
        type: 'drinking_water',
        location: 'Ground Floor',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
    ];

    // Even if school_admin requests ALL schools, engine scopes strictly to sch-01
    const report = calculateImpactMetrics({
      schools: mockSchools,
      facilities: mockFacilities,
      inspections: [],
      findings: [],
      requests: [],
      filters: { ...defaultFilters, schoolId: 'ALL' },
      userRole: 'school_admin',
      userSchoolId: 'sch-01',
    });

    assert.equal(report.totalSchools, 1);
    assert.equal(report.totalStudentsMonitored, 300);
    assert.equal(report.facilityCondition.totalFacilities, 1);
  });

  test('Accurately calculates verification turnaround time and excludes unverified work orders', () => {
    const mockSchools: SchoolRecord[] = [
      {
        id: 'sch-01',
        name: 'School Alpha',
        code: 'SCH-A',
        district: 'Mandya',
        studentCount: 300,
        contactPerson: 'Headmaster',
        contactPhone: '9876543210',
        contactEmail: 'alpha@school.edu',
        address: 'Main Road',
        registeredAt: '2026-01-01',
      },
    ];

    const mockFacilities: FacilityRecord[] = [
      {
        id: 'fac-01',
        schoolId: 'sch-01',
        name: 'Drinking Point 1',
        code: 'DP-01',
        type: 'drinking_water',
        location: 'Ground Floor',
        status: 'functional',
        dateRegistered: '2026-01-01',
        lastInspectionDate: '2026-11-20',
      },
    ];

    const mockRequests: MaintenanceRequest[] = [
      // Verified repair: created Nov 10, verified Nov 14 (4 days turnaround)
      {
        id: 'req-01',
        findingId: 'find-01',
        inspectionId: 'insp-01',
        schoolId: 'sch-01',
        facilityId: 'fac-01',
        facilityName: 'Drinking Point 1',
        facilityType: 'drinking_water',
        title: 'Fix tap valve',
        description: 'Tap leaking water continuously',
        priority: 'high',
        assignedStaffId: 'staff-01',
        assignedStaffName: 'Ramesh Plumber',
        createdBy: 'School Admin',
        createdAt: '2026-11-10T10:00:00Z',
        status: 'verified',
        workUpdates: [],
        completionEvidence: {
          completionNotes: 'Replaced brass washer',
          completedAt: '2026-11-13T10:00:00Z',
          completedByStaffId: 'staff-01',
        },
        verificationDetails: {
          verifiedBy: 'Headmaster',
          verifiedAt: '2026-11-14T10:00:00Z',
          decision: 'approved',
          verificationNotes: 'Tested for 15 minutes, zero leakage.',
        },
      },
      // Completed BUT unverified repair: must NOT count as verified
      {
        id: 'req-02',
        schoolId: 'sch-01',
        facilityId: 'fac-01',
        facilityName: 'Drinking Point 1',
        facilityType: 'drinking_water',
        title: 'Pipe bracket reinforcement',
        description: 'Loose bracket',
        priority: 'low',
        assignedStaffId: 'staff-01',
        assignedStaffName: 'Ramesh Plumber',
        createdBy: 'School Admin',
        createdAt: '2026-11-15T10:00:00Z',
        status: 'completed',
        workUpdates: [],
        completionEvidence: {
          completionNotes: 'Tightened bracket with anchors',
          completedAt: '2026-11-16T10:00:00Z',
          completedByStaffId: 'staff-01',
        },
      },
    ];

    const report = calculateImpactMetrics({
      schools: mockSchools,
      facilities: mockFacilities,
      inspections: [],
      findings: [],
      requests: mockRequests,
      filters: defaultFilters,
      userRole: 'org_admin',
    });

    assert.equal(report.verificationPerformance.totalRequests, 2);
    assert.equal(report.verificationPerformance.completedPendingVerification, 1);
    assert.equal(report.verificationPerformance.verifiedCount, 1);
    assert.equal(report.verificationPerformance.averageTurnaroundDays, 4);
  });

  test('Filters data accurately by date range preset', () => {
    const today = new Date().toISOString();
    const fortyDaysAgo = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString();
    const hundredDaysAgo = new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString();

    assert.equal(isWithinDateRange(today, '30_DAYS'), true);
    assert.equal(isWithinDateRange(fortyDaysAgo, '30_DAYS'), false);

    assert.equal(isWithinDateRange(fortyDaysAgo, '90_DAYS'), true);
    assert.equal(isWithinDateRange(hundredDaysAgo, '90_DAYS'), false);

    assert.equal(isWithinDateRange(today, 'ALL'), true);
    assert.equal(isWithinDateRange(hundredDaysAgo, 'ALL'), true);
  });
});
