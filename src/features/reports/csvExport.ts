import type { OverallImpactReport } from './types';
import type { FacilityRecord } from '@/features/facilities/types';
import type { MaintenanceRequest } from '@/features/maintenance/types';

/**
 * Escapes CSV field content according to RFC 4180.
 */
function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const stringValue = String(value);
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n') || stringValue.includes('\r')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return `"${stringValue}"`;
}

/**
 * Exports sanitized, role-scoped report data to CSV without sensitive personal info.
 */
export function exportReportToCSV(
  report: OverallImpactReport,
  facilitiesList: FacilityRecord[],
  requestsList: MaintenanceRequest[]
): void {
  const lines: string[] = [];

  // 1. Report Metadata
  lines.push('JALSETU WASH MONITORING PLATFORM — OPERATIONAL & IMPACT REPORT');
  lines.push(`Generated: ${new Date().toISOString().replace('T', ' ').slice(0, 19)}`);
  lines.push(`Reporting Period: ${report.reportingPeriodLabel}`);
  lines.push(`Access Scope: ${report.isScopedToSingleSchool ? `Single Campus (${report.schoolName || 'School Admin'})` : 'Organization-Wide'}`);
  lines.push('');

  // 2. Executive Metrics Summary
  lines.push('--- EXECUTIVE METRICS SUMMARY ---');
  lines.push('Metric,Value,Basis / Denominator');
  lines.push(`Total Schools Monitored,${escapeCSV(report.totalSchools)},Active enrolled schools`);
  lines.push(`Total Students Monitored (Illustrative Sample),${escapeCSV(report.totalStudentsMonitored)},Enrolled student population (sample data)`);
  lines.push(`Functional Facility Rate,${escapeCSV(report.facilityCondition.functionalRate !== null ? `${report.facilityCondition.functionalRate}%` : 'N/A')},Functional assessed / Total assessed (excludes unknown)`);
  lines.push(`Inspection Audit Coverage,${escapeCSV(`${report.facilityCondition.coverageRate}%`)},Assessed facilities (${report.facilityCondition.assessedFacilities}) / Total registered (${report.facilityCondition.totalFacilities})`);
  lines.push(`Functional Facilities,${escapeCSV(report.facilityCondition.functional)},All criteria passed verification`);
  lines.push(`Facilities Needing Repair,${escapeCSV(report.facilityCondition.needsRepair)},Non-critical active maintenance issues`);
  lines.push(`Non-Functional Facilities,${escapeCSV(report.facilityCondition.nonFunctional)},Critical operational outages`);
  lines.push(`Uninspected / Unknown,${escapeCSV(report.facilityCondition.unknown)},Pending baseline inspection`);
  lines.push(`Open Maintenance Work Orders,${escapeCSV(report.verificationPerformance.openRequests)},Requests not yet verified or resolved`);
  lines.push(`Completed Pending Verification,${escapeCSV(report.verificationPerformance.completedPendingVerification)},Repairs awaiting administrator sign-off`);
  lines.push(`Average Verification Turnaround,${escapeCSV(report.verificationPerformance.averageTurnaroundDays !== null ? `${report.verificationPerformance.averageTurnaroundDays} days` : 'N/A')},Time from creation to admin verification`);
  lines.push(`Repeat Defect Patterns Flagged,${escapeCSV(report.repeatFailurePatterns.length)},Facilities with chronic repeat audit failures`);
  lines.push('');

  // 3. Facility Inventory & Operational Status Table
  lines.push('--- REGISTERED FACILITY ASSET STATUS ---');
  lines.push('Facility Code,Facility Name,Category,School Name,Location,Calculated Status,Last Inspected');
  for (const fac of facilitiesList) {
    lines.push([
      escapeCSV(fac.code),
      escapeCSV(fac.name),
      escapeCSV(fac.type.replace('_', ' ')),
      escapeCSV(fac.schoolId),
      escapeCSV(fac.location),
      escapeCSV(fac.status.replace('_', ' ')),
      escapeCSV(fac.lastInspectionDate || 'Uninspected'),
    ].join(','));
  }
  lines.push('');

  // 4. Maintenance Work Orders Performance Table
  lines.push('--- MAINTENANCE WORK ORDERS & REPAIRS ---');
  lines.push('Request ID,Title,Facility Code,Priority,Status,Assigned Tech,Created Date,Target Due Date,Verified Date');
  for (const req of requestsList) {
    lines.push([
      escapeCSV(req.id),
      escapeCSV(req.title),
      escapeCSV(req.facilityCode),
      escapeCSV(req.priority.toUpperCase()),
      escapeCSV(req.status.replace('_', ' ').toUpperCase()),
      escapeCSV(req.assignedStaffName || 'Unassigned'),
      escapeCSV(req.createdAt.split('T')[0]),
      escapeCSV(req.dueDate || 'Standard SLA'),
      escapeCSV(req.verificationDetails?.verifiedAt || 'Unverified'),
    ].join(','));
  }

  const csvContent = lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const filename = `jalsetu_impact_report_${new Date().toISOString().split('T')[0]}.csv`;
  anchor.href = url;
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
