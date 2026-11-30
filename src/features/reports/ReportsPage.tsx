import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from '@/features/inspections';
import { useMaintenance } from '@/features/maintenance';
import { calculateImpactMetrics } from './metrics';
import { exportReportToCSV } from './csvExport';
import type { ReportFilters, DateRangePreset } from './types';
import { Button, Card, Badge, Input } from '@/components/ui';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Download,
  Calendar,
  Building,
  Droplets,
  Clock,
  History,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  FileSpreadsheet,
  AlertCircle,
  Wrench,
  Search,
  BarChart3,
} from 'lucide-react';

export function ReportsPage() {
  const { user, role } = useAuth();
  const { schools } = useSchools();
  const { facilities } = useFacilities();
  const { inspections, findings } = useInspections();
  const { requests } = useMaintenance();

  // Find assigned school ID if school admin
  const userSchoolId = useMemo(() => {
    if (role === 'school_admin' && user?.schoolName) {
      return schools.find((s) => s.name.toLowerCase() === user.schoolName?.toLowerCase())?.id;
    }
    return undefined;
  }, [role, user?.schoolName, schools]);

  // Filters State
  const [filters, setFilters] = useState<ReportFilters>({
    schoolId: userSchoolId || 'ALL',
    district: 'ALL',
    facilityCategory: 'ALL',
    dateRange: 'ALL',
  });

  const [searchTableQuery, setSearchTableQuery] = useState('');

  // Extract distinct districts
  const districts = useMemo(() => {
    return Array.from(new Set(schools.map((s) => s.district))).filter(Boolean);
  }, [schools]);

  // Calculate Authoritative Impact Metrics
  const report = useMemo(() => {
    return calculateImpactMetrics({
      schools,
      facilities,
      inspections,
      findings,
      requests,
      filters,
      userRole: role,
      userSchoolId,
    });
  }, [schools, facilities, inspections, findings, requests, filters, role, userSchoolId]);

  const hasActiveFilters =
    filters.schoolId !== (userSchoolId || 'ALL') ||
    filters.district !== 'ALL' ||
    filters.facilityCategory !== 'ALL' ||
    filters.dateRange !== 'ALL';

  const resetFilters = () => {
    setFilters({
      schoolId: userSchoolId || 'ALL',
      district: 'ALL',
      facilityCategory: 'ALL',
      dateRange: 'ALL',
    });
  };

  const handleExportCSV = () => {
    exportReportToCSV(report, facilities, requests);
  };

  // Recharts condition data
  const conditionChartData = useMemo(() => {
    const fc = report.facilityCondition;
    return [
      { name: 'Functional', value: fc.functional, color: '#315D4B' },
      { name: 'Needs Repair', value: fc.needsRepair, color: '#D97706' },
      { name: 'Non-Functional', value: fc.nonFunctional, color: '#DC2626' },
      { name: 'Under Maintenance', value: fc.underMaintenance, color: '#3B82F6' },
      { name: 'Unknown (Uninspected)', value: fc.unknown, color: '#6B7280' },
    ].filter((item) => item.value > 0);
  }, [report.facilityCondition]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      
      {/* ─── Page Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-forest uppercase tracking-wider">
              {role === 'org_admin'
                ? 'State WASH Impact & Organization Overview'
                : role === 'school_admin'
                ? 'Campus WASH Operational Report'
                : 'Inspection & Service Performance Report'}
            </span>
            <span className="text-charcoal/30">&bull;</span>
            <Badge size="sm" color="forest" dot>
              {role.replace('_', ' ')}
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            {report.isScopedToSingleSchool && report.schoolName
              ? `${report.schoolName} — Operational Insights`
              : 'School WASH Impact & Audit Insights'}
          </h1>
          <p className="text-sm text-charcoal/60 mt-0.5">
            Verified operational statistics derived directly from on-site field checklists, administrator repair sign-offs, and repeat pattern logs.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="md"
            variant="outline"
            leftIcon={<Download size={16} />}
            onClick={handleExportCSV}
            className="text-xs font-semibold"
          >
            Export CSV Report
          </Button>
        </div>
      </div>

      {/* Zero Schools Empty State Notice */}
      {schools.length === 0 && (
        <Card className="p-8 text-center space-y-3 bg-white/80 animate-fade-in-up">
          <div className="w-12 h-12 rounded-full bg-mint/40 text-forest flex items-center justify-center mx-auto">
            <BarChart3 size={24} />
          </div>
          <h3 className="font-serif font-bold text-lg text-charcoal">No School Data to Report</h3>
          <p className="text-xs text-charcoal/60 max-w-md mx-auto">
            Analytical insights, condition rates, and repair metrics will populate automatically as schools are registered and WASH facilities are audited.
          </p>
        </Card>
      )}

      {/* ─── Multi-Filter & Time Period Bar ─── */}
      <Card className="p-4 sm:p-5 bg-white/95 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* School Selector (Org Admin only) */}
          <div className={role === 'org_admin' ? 'sm:col-span-4' : 'hidden'}>
            <label className="block text-[11px] font-bold text-charcoal mb-1 flex items-center gap-1">
              <Building size={12} className="text-forest" />
              <span>School Campus</span>
            </label>
            <select
              value={filters.schoolId}
              onChange={(e) => setFilters((prev) => ({ ...prev, schoolId: e.target.value }))}
              className="w-full h-10 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs focus:outline-none focus:ring-2 focus:ring-forest/30"
            >
              <option value="ALL">All Enrolled Schools ({schools.length})</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {/* District Selector (Org Admin only) */}
          <div className={role === 'org_admin' ? 'sm:col-span-3' : 'hidden'}>
            <label className="block text-[11px] font-bold text-charcoal mb-1 flex items-center gap-1">
              <Building size={12} className="text-forest" />
              <span>District</span>
            </label>
            <select
              value={filters.district}
              onChange={(e) => setFilters((prev) => ({ ...prev, district: e.target.value }))}
              className="w-full h-10 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs focus:outline-none focus:ring-2 focus:ring-forest/30"
            >
              <option value="ALL">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Facility Category Selector */}
          <div className={role === 'org_admin' ? 'sm:col-span-3' : 'sm:col-span-6'}>
            <label className="block text-[11px] font-bold text-charcoal mb-1 flex items-center gap-1">
              <Droplets size={12} className="text-forest" />
              <span>WASH Facility Category</span>
            </label>
            <select
              value={filters.facilityCategory}
              onChange={(e) => setFilters((prev) => ({ ...prev, facilityCategory: e.target.value }))}
              className="w-full h-10 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs focus:outline-none focus:ring-2 focus:ring-forest/30"
            >
              <option value="ALL">All WASH Categories</option>
              <option value="drinking_water">Drinking Water Points</option>
              <option value="handwashing">Handwashing Stations</option>
              <option value="toilet">Toilet & Sanitation Blocks</option>
              <option value="water_tank">Water Storage Tanks</option>
            </select>
          </div>

          {/* Date Range Selector */}
          <div className={role === 'org_admin' ? 'sm:col-span-2' : 'sm:col-span-6'}>
            <label className="block text-[11px] font-bold text-charcoal mb-1 flex items-center gap-1">
              <Calendar size={12} className="text-forest" />
              <span>Reporting Horizon</span>
            </label>
            <select
              value={filters.dateRange}
              onChange={(e) => setFilters((prev) => ({ ...prev, dateRange: e.target.value as DateRangePreset }))}
              className="w-full h-10 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs focus:outline-none focus:ring-2 focus:ring-forest/30"
            >
              <option value="ALL">All Recorded Time</option>
              <option value="30_DAYS">Past 30 Days</option>
              <option value="90_DAYS">Past 90 Days</option>
              <option value="THIS_YEAR">Calendar Year {new Date().getFullYear()}</option>
            </select>
          </div>

        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-charcoal/8 text-xs text-charcoal/60">
            <span>
              Active Filter Scope: <strong>{report.reportingPeriodLabel}</strong>
              {filters.facilityCategory !== 'ALL' && ` &bull; ${filters.facilityCategory.replace('_', ' ')}`}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-forest hover:underline font-semibold cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </Card>

      {/* ─── Executive KPI Metric Strip ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        {/* Functional Rate Card */}
        <Card className="p-4 bg-white/90 border-charcoal/8 space-y-1">
          <div className="flex items-center justify-between text-charcoal/50 text-xs font-semibold">
            <span>Functional Asset Rate</span>
            <TrendingUp size={14} className="text-forest" />
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-forest">
            {report.facilityCondition.functionalRate !== null
              ? `${report.facilityCondition.functionalRate}%`
              : 'N/A'}
          </p>
          <p className="text-[10px] text-charcoal/55 leading-tight">
            {report.facilityCondition.functional} functional of {report.facilityCondition.assessedFacilities} assessed
            (excludes uninspected)
          </p>
        </Card>

        {/* Audit Coverage Card */}
        <Card className="p-4 bg-white/90 border-charcoal/8 space-y-1">
          <div className="flex items-center justify-between text-charcoal/50 text-xs font-semibold">
            <span>Inspection Audit Coverage</span>
            <CheckCircle2 size={14} className="text-forest" />
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            {report.facilityCondition.coverageRate}%
          </p>
          <p className="text-[10px] text-charcoal/55 leading-tight">
            {report.facilityCondition.assessedFacilities} audited of {report.facilityCondition.totalFacilities} registered
          </p>
        </Card>

        {/* Open Requests Card */}
        <Card className="p-4 bg-white/90 border-charcoal/8 space-y-1">
          <div className="flex items-center justify-between text-charcoal/50 text-xs font-semibold">
            <span>Open Maintenance</span>
            <Wrench size={14} className="text-amber-700" />
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-900">
            {report.verificationPerformance.openRequests}
          </p>
          <p className="text-[10px] text-amber-800 leading-tight">
            {report.verificationPerformance.completedPendingVerification} completed awaiting admin verification
          </p>
        </Card>

        {/* Average Verification Turnaround Card */}
        <Card className="p-4 bg-white/90 border-charcoal/8 space-y-1">
          <div className="flex items-center justify-between text-charcoal/50 text-xs font-semibold">
            <span>Avg Verification Time</span>
            <Clock size={14} className="text-forest" />
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            {report.verificationPerformance.averageTurnaroundDays !== null
              ? `${report.verificationPerformance.averageTurnaroundDays}d`
              : 'N/A'}
          </p>
          <p className="text-[10px] text-charcoal/55 leading-tight">
            {report.verificationPerformance.verifiedTurnaroundRecordsCount > 0
              ? `Derived from ${report.verificationPerformance.verifiedTurnaroundRecordsCount} verified repairs`
              : 'No verified repairs in period'}
          </p>
        </Card>

      </div>

      {/* ─── Visualizations Section (Recharts) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left: Facility Condition Distribution (Pie Chart) */}
        <Card className="lg:col-span-5 p-5 bg-white/95 space-y-4">
          <div className="flex items-center justify-between border-b border-charcoal/8 pb-2">
            <div>
              <h3 className="font-serif font-bold text-sm text-charcoal uppercase tracking-wider">
                Facility Condition Distribution
              </h3>
              <p className="text-[11px] text-charcoal/50">
                Calculated via Centralized Recovery Engine
              </p>
            </div>
            <span className="text-xs font-bold text-charcoal/70">
              {report.facilityCondition.totalFacilities} total
            </span>
          </div>

          {conditionChartData.length > 0 ? (
            <div className="h-56 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conditionChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {conditionChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} facilities`, name]}
                    contentStyle={{
                      backgroundColor: '#F6F1E7',
                      borderColor: '#292F2B20',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-charcoal/50">
              No facilities found matching current filters.
            </div>
          )}

          {/* Condition Breakdown Legend Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-charcoal/6 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#315D4B]" />
              <span className="text-charcoal/70">Functional ({report.facilityCondition.functional})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
              <span className="text-charcoal/70">Needs Repair ({report.facilityCondition.needsRepair})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
              <span className="text-charcoal/70">Non-Functional ({report.facilityCondition.nonFunctional})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#6B7280]" />
              <span className="text-charcoal/70">Unknown ({report.facilityCondition.unknown})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
              <span className="text-charcoal/70">In Progress ({report.facilityCondition.underMaintenance})</span>
            </div>
          </div>
        </Card>

        {/* Right: Inspection Activity Trends Over Time */}
        <Card className="lg:col-span-7 p-5 bg-white/95 space-y-4">
          <div className="flex items-center justify-between border-b border-charcoal/8 pb-2">
            <div>
              <h3 className="font-serif font-bold text-sm text-charcoal uppercase tracking-wider">
                Inspection & Finding Timeline
              </h3>
              <p className="text-[11px] text-charcoal/50">
                Monthly on-site audit volume and defect discovery
              </p>
            </div>
            <span className="text-xs text-forest font-semibold">
              Ground-Truth Log
            </span>
          </div>

          {report.activityTrends.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.activityTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="periodLabel" tick={{ fontSize: 11, fill: '#292F2B80' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#292F2B80' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F6F1E7',
                      borderColor: '#292F2B20',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="inspectionsCount" name="Audits Conducted" fill="#315D4B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="findingsCount" name="Defects Flagged" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-charcoal/50">
              No audit records exist for the selected date horizon.
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-charcoal/6 text-xs text-charcoal/60">
            <span className="text-[11px]">
              Green bars: Verified Audits &bull; Amber bars: Deficiencies Flagged
            </span>
            <span className="font-mono text-[10px] text-charcoal/40">SDG 6.1 & 6.2 Monitoring</span>
          </div>
        </Card>

      </div>

      {/* ─── Organization View: Schools Requiring Attention ─── */}
      {!report.isScopedToSingleSchool && (
        <Card className="p-5 bg-white/95 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-charcoal/8 pb-3">
            <div>
              <h3 className="font-serif font-bold text-base text-charcoal flex items-center gap-2">
                <AlertCircle size={16} className="text-amber-700" />
                <span>School Operational Status & Attention Ranking</span>
              </h3>
              <p className="text-xs text-charcoal/55 mt-0.5">
                Prioritized by outage severity, repeat failure patterns, and unverified work orders.
              </p>
            </div>

            <div className="w-full sm:w-64">
              <Input
                placeholder="Search school name or district..."
                value={searchTableQuery}
                onChange={(e) => setSearchTableQuery(e.target.value)}
                leftIcon={<Search size={14} />}
              />
            </div>
          </div>

          {report.schoolsRequiringAttention.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-charcoal/10 text-charcoal/50 uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">School Name</th>
                    <th className="py-2.5 px-3">District</th>
                    <th className="py-2.5 px-3 text-center">Facilities</th>
                    <th className="py-2.5 px-3 text-center">Critical Outages</th>
                    <th className="py-2.5 px-3 text-center">Needs Repair</th>
                    <th className="py-2.5 px-3 text-center">Open Tickets</th>
                    <th className="py-2.5 px-3 text-center">Repeat Patterns</th>
                    <th className="py-2.5 px-3">Primary Operational Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/6">
                  {report.schoolsRequiringAttention
                    .filter((s) => {
                      const q = searchTableQuery.toLowerCase().trim();
                      return !q || s.schoolName.toLowerCase().includes(q) || s.district.toLowerCase().includes(q);
                    })
                    .map((s) => (
                      <tr key={s.schoolId} className="hover:bg-ivory/50 transition-colors">
                        <td className="py-3 px-3 font-semibold text-charcoal">
                          {s.schoolName}
                        </td>
                        <td className="py-3 px-3 text-charcoal/70">
                          {s.district}
                        </td>
                        <td className="py-3 px-3 text-center font-medium">
                          {s.totalFacilities}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {s.nonFunctionalCount > 0 ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                              {s.nonFunctionalCount}
                            </span>
                          ) : (
                            <span className="text-charcoal/30">0</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {s.needsRepairCount > 0 ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">
                              {s.needsRepairCount}
                            </span>
                          ) : (
                            <span className="text-charcoal/30">0</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-charcoal">
                          {s.openTicketsCount}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {s.repeatDefectsCount > 0 ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              {s.repeatDefectsCount}x Pattern
                            </span>
                          ) : (
                            <span className="text-charcoal/30">None</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-charcoal/75 italic">
                          {s.attentionReason}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-charcoal/50">
              No school operational issues detected.
            </div>
          )}
        </Card>
      )}

      {/* ─── Repeat Failure Alert Summaries ─── */}
      {report.repeatFailurePatterns.length > 0 && (
        <Card className="p-5 bg-amber-50/50 border-amber-200 space-y-3">
          <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
            <div className="flex items-center gap-2">
              <History size={16} className="text-amber-800" />
              <h3 className="font-serif font-bold text-sm text-amber-950 uppercase tracking-wider">
                Repeat Failure & Chronic Pattern Alerts ({report.repeatFailurePatterns.length})
              </h3>
            </div>
            <span className="text-[11px] text-amber-900/80">
              Flagged in 2+ historical inspection audits
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.repeatFailurePatterns.map((pat) => (
              <div
                key={pat.id}
                className="p-3.5 rounded-xl border border-amber-200 bg-white/90 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-900 border border-amber-300">
                    {pat.occurrenceCount}x Chronic Failure
                  </span>
                  <span className="font-mono text-[10px] text-charcoal/50">
                    {pat.facilityCode}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-charcoal">{pat.questionText}</h4>
                  <p className="text-[11px] text-charcoal/60 mt-0.5">
                    {pat.facilityName} &bull; {pat.schoolName}
                  </p>
                </div>
                <div className="pt-2 border-t border-charcoal/6 flex items-center justify-between text-[11px]">
                  <span className="text-charcoal/50">
                    Audited: {pat.datesReported.join(', ')}
                  </span>
                  <span className="capitalize font-semibold text-charcoal">
                    Status: {pat.currentMaintenanceStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ─── Methodological Ground-Truth Standards Disclaimer ─── */}
      <div className="p-4 rounded-xl bg-ivory border border-charcoal/10 text-xs text-charcoal/65 flex items-start gap-3">
        <FileSpreadsheet size={16} className="text-forest shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-charcoal">Data Integrity & SDG 6 Compliance Notes</p>
          <p className="text-[11px] leading-relaxed">
            All percentages and metrics are deterministically evaluated from verified on-site inspection audits and administrative maintenance sign-offs. In compliance with JALSETU governance, completed repairs awaiting verification are strictly excluded from functional recovery rates until formally approved by school or state administrators.
          </p>
        </div>
      </div>

    </div>
  );
}
