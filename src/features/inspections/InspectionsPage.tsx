import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from './InspectionContext';
import type { InspectionRecord, InspectionFinding, FindingSeverity, FollowUpStatus } from './types';
import { Button, Card, StatusBadge, Badge, Input } from '@/components/ui';
import { InspectionWizard } from './InspectionWizard';
import { InspectionDetailModal } from './InspectionDetailModal';
import { FindingDetailModal } from './FindingDetailModal';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
  SchoolIllustration,
} from '@/assets/illustrations';
import {
  ClipboardCheck,
  Plus,
  Search,
  Calendar,
  User,
  Building,
  RotateCcw,
  ShieldAlert,
  ArrowRight,
  Clock,
  Camera,
  AlertTriangle,
  CheckCircle2,
  ListFilter,
  Layers,
  Eye,
  Info,
} from 'lucide-react';

type DateRangePreset = 'ALL' | '7_DAYS' | '30_DAYS' | '90_DAYS';

export function InspectionsPage() {
  const { role, user, switchRole } = useAuth();
  const { schools } = useSchools();
  const { facilities, selectedSchoolId } = useFacilities();
  const { inspections, findings } = useInspections();

  // Active view: 'timeline' (chronological audit history) vs 'findings' (issue tracking)
  const [activeTab, setActiveTab] = useState<'timeline' | 'findings'>('timeline');

  // Mode: 'history' vs 'audit' (running the mobile inspection wizard)
  const [isAuditing, setIsAuditing] = useState(false);
  const [selectedInspectionForDetails, setSelectedInspectionForDetails] = useState<InspectionRecord | null>(null);
  const [selectedFindingForDetails, setSelectedFindingForDetails] = useState<InspectionFinding | null>(null);

  // Common and view-specific filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState<string>('ALL');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedOutcomeFilter, setSelectedOutcomeFilter] = useState<string>('ALL');
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<string>('ALL');
  const [selectedFollowUpFilter, setSelectedFollowUpFilter] = useState<string>('ALL');
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangePreset>('ALL');

  // Determine role-based school scoping
  const adminSchoolId = useMemo(() => {
    if (role === 'school_admin' && user?.schoolName) {
      return schools.find((s) => s.name.toLowerCase() === user.schoolName?.toLowerCase())?.id;
    }
    return undefined;
  }, [role, user?.schoolName, schools]);

  // Filtered Inspections
  const filteredInspections = useMemo(() => {
    return inspections.filter((insp) => {
      // Role scope: School Admin only sees their own school
      if (role === 'school_admin' && adminSchoolId && insp.schoolId !== adminSchoolId) {
        return false;
      }

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        insp.facilityName.toLowerCase().includes(q) ||
        insp.facilityCode.toLowerCase().includes(q) ||
        insp.schoolName.toLowerCase().includes(q) ||
        insp.inspectorName.toLowerCase().includes(q);

      const matchesSchool =
        selectedSchoolFilter === 'ALL' || insp.schoolId === selectedSchoolFilter;

      const matchesCategory =
        selectedCategoryFilter === 'ALL' || insp.facilityType === selectedCategoryFilter;

      const matchesOutcome =
        selectedOutcomeFilter === 'ALL' || insp.outcomeStatus === selectedOutcomeFilter;

      // Date range filtering
      let matchesDate = true;
      if (dateRangeFilter !== 'ALL') {
        const auditTime = new Date(insp.inspectionDate).getTime();
        const diffDays = (Date.now() - auditTime) / (1000 * 60 * 60 * 24);
        if (dateRangeFilter === '7_DAYS' && diffDays > 7) matchesDate = false;
        if (dateRangeFilter === '30_DAYS' && diffDays > 30) matchesDate = false;
        if (dateRangeFilter === '90_DAYS' && diffDays > 90) matchesDate = false;
      }

      return matchesSearch && matchesSchool && matchesCategory && matchesOutcome && matchesDate;
    });
  }, [
    inspections,
    role,
    adminSchoolId,
    searchQuery,
    selectedSchoolFilter,
    selectedCategoryFilter,
    selectedOutcomeFilter,
    dateRangeFilter,
  ]);

  // Filtered Findings
  const filteredFindings = useMemo(() => {
    return findings.filter((find) => {
      // Role scope: School Admin only sees their own school
      if (role === 'school_admin' && adminSchoolId && find.schoolId !== adminSchoolId) {
        return false;
      }

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        find.facilityName.toLowerCase().includes(q) ||
        find.facilityCode.toLowerCase().includes(q) ||
        find.schoolName.toLowerCase().includes(q) ||
        find.questionText.toLowerCase().includes(q) ||
        find.inspectorName.toLowerCase().includes(q);

      const matchesSchool =
        selectedSchoolFilter === 'ALL' || find.schoolId === selectedSchoolFilter;

      const matchesCategory =
        selectedCategoryFilter === 'ALL' || find.facilityType === selectedCategoryFilter;

      const matchesSeverity =
        selectedSeverityFilter === 'ALL' || find.severity === selectedSeverityFilter;

      const matchesFollowUp =
        selectedFollowUpFilter === 'ALL' || find.followUpStatus === selectedFollowUpFilter;

      // Date range filtering
      let matchesDate = true;
      if (dateRangeFilter !== 'ALL') {
        const reportedTime = new Date(find.dateReported).getTime();
        const diffDays = (Date.now() - reportedTime) / (1000 * 60 * 60 * 24);
        if (dateRangeFilter === '7_DAYS' && diffDays > 7) matchesDate = false;
        if (dateRangeFilter === '30_DAYS' && diffDays > 30) matchesDate = false;
        if (dateRangeFilter === '90_DAYS' && diffDays > 90) matchesDate = false;
      }

      return (
        matchesSearch &&
        matchesSchool &&
        matchesCategory &&
        matchesSeverity &&
        matchesFollowUp &&
        matchesDate
      );
    });
  }, [
    findings,
    role,
    adminSchoolId,
    searchQuery,
    selectedSchoolFilter,
    selectedCategoryFilter,
    selectedSeverityFilter,
    selectedFollowUpFilter,
    dateRangeFilter,
  ]);

  // Metric counts for findings
  const criticalCount = useMemo(
    () => findings.filter((f) => f.severity === 'critical' && f.followUpStatus !== 'resolved').length,
    [findings]
  );
  const highCount = useMemo(
    () => findings.filter((f) => f.severity === 'high' && f.followUpStatus !== 'resolved').length,
    [findings]
  );
  const mediumCount = useMemo(
    () => findings.filter((f) => f.severity === 'medium' && f.followUpStatus !== 'resolved').length,
    [findings]
  );
  const lowCount = useMemo(
    () => findings.filter((f) => f.severity === 'low' && f.followUpStatus !== 'resolved').length,
    [findings]
  );
  const totalOpenFindings = useMemo(
    () => findings.filter((f) => f.followUpStatus !== 'resolved').length,
    [findings]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedSchoolFilter !== 'ALL' ||
    selectedCategoryFilter !== 'ALL' ||
    selectedOutcomeFilter !== 'ALL' ||
    selectedSeverityFilter !== 'ALL' ||
    selectedFollowUpFilter !== 'ALL' ||
    dateRangeFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSchoolFilter('ALL');
    setSelectedCategoryFilter('ALL');
    setSelectedOutcomeFilter('ALL');
    setSelectedSeverityFilter('ALL');
    setSelectedFollowUpFilter('ALL');
    setDateRangeFilter('ALL');
  };

  const getIllustration = (type: string) => {
    switch (type) {
      case 'drinking_water':
        return <WaterIllustration size={24} />;
      case 'handwashing':
        return <HandwashIllustration size={24} />;
      case 'toilet':
        return <SanitationIllustration size={24} />;
      default:
        return <SchoolIllustration size={24} />;
    }
  };

  const getSeverityBadge = (severity: FindingSeverity) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-300">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            Critical
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
            High
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-yellow-100 text-yellow-900 border border-yellow-300">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-600" />
            Medium
          </span>
        );
      case 'low':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-mint text-forest border border-forest/20">
            <span className="w-1.5 h-1.5 rounded-full bg-forest" />
            Low
          </span>
        );
    }
  };

  const getFollowUpStatusBadge = (status: FollowUpStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
            <AlertTriangle size={10} />
            Open
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Eye size={10} />
            Under Review
          </span>
        );
      case 'acknowledged':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock size={10} />
            Acknowledged
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-mint/50 text-forest border border-forest/30">
            <CheckCircle2 size={10} />
            Resolved
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-14">
      
      {/* ─── Top Page Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-forest uppercase tracking-wider">
              {role === 'inspector'
                ? 'Field Verification Engine'
                : 'Facility Audit & Issue Management'}
            </span>
            <span className="text-charcoal/30">&bull;</span>
            <Badge size="sm" color="forest" dot>
              {role.replace('_', ' ')}
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            WASH Facility Inspections & Issues
          </h1>
          <p className="text-sm text-charcoal/60 mt-0.5">
            Conduct standardized mobile walk-through checklists, explore audit history, and track verified deficiency findings.
          </p>
        </div>

        {!isAuditing && role !== 'maintenance' && (
          <Button
            size="md"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsAuditing(true)}
            className="shrink-0"
          >
            Start New Inspection
          </Button>
        )}
      </div>

      {/* Role Notice for Maintenance Staff */}
      {role === 'maintenance' && !isAuditing && (
        <div className="p-4 rounded-xl bg-peach/20 border border-peach/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <ShieldAlert size={18} className="text-charcoal/70 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-charcoal">Maintenance Staff View</p>
              <p className="text-charcoal/65">
                Checklist inspections are recorded by Inspectors and School Admins. Maintenance technicians review active deficiency findings below.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={() => switchRole('inspector')}
            >
              Switch to Inspector
            </Button>
          </div>
        </div>
      )}

      {/* ─── If in Active Auditing Wizard Mode ─── */}
      {isAuditing ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsAuditing(false)}
              className="text-xs font-medium text-forest hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>&larr; Exit to Inspection History</span>
            </button>
            <span className="text-xs text-charcoal/50">
              Mobile Audit Walk-through Mode
            </span>
          </div>

          <InspectionWizard
            initialSchoolId={selectedSchoolId}
            onComplete={() => {
              // Stays on confirmation screen inside wizard until user chooses to view log
            }}
            onCancel={() => setIsAuditing(false)}
          />
        </div>
      ) : (
        /* ─── Normal Mode: Tab Navigation & Content ─── */
        <div className="space-y-6">

          {/* Tab Navigation Strip */}
          <div className="flex items-center gap-2 border-b border-charcoal/10 pb-1">
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-serif text-sm font-bold transition-colors cursor-pointer border-b-2 ${
                activeTab === 'timeline'
                  ? 'border-forest text-forest bg-white/60'
                  : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
              }`}
            >
              <Clock size={16} />
              <span>Audit History & Timeline</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-charcoal/10 text-charcoal font-sans font-semibold">
                {inspections.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('findings')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-serif text-sm font-bold transition-colors cursor-pointer border-b-2 ${
                activeTab === 'findings'
                  ? 'border-forest text-forest bg-white/60'
                  : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
              }`}
            >
              <AlertTriangle size={16} />
              <span>Issue Tracking & Findings</span>
              <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-sans font-semibold ${
                totalOpenFindings > 0 ? 'bg-red-100 text-red-800' : 'bg-charcoal/10 text-charcoal'
              }`}>
                {totalOpenFindings} open
              </span>
            </button>
          </div>

          {/* ══════════ TAB 1: AUDIT HISTORY & TIMELINE ══════════ */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="p-3.5 bg-white/80 border-charcoal/8">
                  <p className="text-xs text-charcoal/50 font-medium">Audits Conducted</p>
                  <p className="text-2xl font-serif font-bold text-charcoal mt-0.5">
                    {inspections.length}
                  </p>
                  <p className="text-[11px] text-charcoal/45">Verified audit logs</p>
                </Card>

                <Card className="p-3.5 bg-white/80 border-charcoal/8">
                  <p className="text-xs text-charcoal/50 font-medium">Functional Passed</p>
                  <p className="text-2xl font-serif font-bold text-forest mt-0.5">
                    {inspections.filter((i) => i.outcomeStatus === 'functional').length}
                  </p>
                  <p className="text-[11px] text-forest font-medium">All criteria met</p>
                </Card>

                <Card className="p-3.5 bg-white/80 border-charcoal/8">
                  <p className="text-xs text-charcoal/50 font-medium">Deficiencies Flagged</p>
                  <p className="text-2xl font-serif font-bold text-amber-700 mt-0.5">
                    {inspections.filter((i) => i.outcomeStatus === 'needs_repair' || i.outcomeStatus === 'non_functional').length}
                  </p>
                  <p className="text-[11px] text-amber-700 font-medium">Action items noted</p>
                </Card>

                <Card className="p-3.5 bg-white/80 border-charcoal/8">
                  <p className="text-xs text-charcoal/50 font-medium">Monitored Facilities</p>
                  <p className="text-2xl font-serif font-bold text-charcoal mt-0.5">
                    {facilities.length}
                  </p>
                  <p className="text-[11px] text-charcoal/45">Total registered assets</p>
                </Card>
              </div>

              {/* Search & Multi-Filter Bar */}
              <Card className="p-4 sm:p-5 bg-white/90 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  
                  <div className="sm:col-span-4">
                    <Input
                      placeholder="Search by facility, code, school or inspector..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      leftIcon={<Search size={16} />}
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={selectedSchoolFilter}
                      onChange={(e) => setSelectedSchoolFilter(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                      aria-label="Filter by school"
                    >
                      <option value="ALL">All Schools ({schools.length})</option>
                      {schools.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <select
                      value={selectedCategoryFilter}
                      onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                      aria-label="Filter by category"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="drinking_water">Drinking Water</option>
                      <option value="handwashing">Handwashing</option>
                      <option value="toilet">Toilets</option>
                      <option value="water_tank">Water Storage</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={selectedOutcomeFilter}
                      onChange={(e) => setSelectedOutcomeFilter(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                      aria-label="Filter by outcome status"
                    >
                      <option value="ALL">All Outcomes</option>
                      <option value="functional">Functional</option>
                      <option value="needs_repair">Needs Repair</option>
                      <option value="non_functional">Non-functional</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </div>

                </div>

                {/* Date Presets Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-charcoal/8 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-charcoal/50 flex items-center gap-1 font-medium">
                      <Calendar size={13} className="text-forest" />
                      Date Range:
                    </span>
                    <div className="inline-flex rounded-lg border border-charcoal/15 p-0.5 bg-ivory">
                      {(['ALL', '7_DAYS', '30_DAYS', '90_DAYS'] as DateRangePreset[]).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDateRangeFilter(preset)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                            dateRangeFilter === preset
                              ? 'bg-white text-forest shadow-xs'
                              : 'text-charcoal/60 hover:text-charcoal'
                          }`}
                        >
                          {preset === 'ALL'
                            ? 'All Time'
                            : preset === '7_DAYS'
                            ? 'Past 7 Days'
                            : preset === '30_DAYS'
                            ? 'Past 30 Days'
                            : 'Past 90 Days'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 text-forest hover:underline font-medium cursor-pointer"
                    >
                      <RotateCcw size={12} />
                      <span>Reset filters</span>
                    </button>
                  )}
                </div>
              </Card>

              {/* Chronological Inspection Timeline */}
              {filteredInspections.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-2">
                      <Layers size={15} className="text-forest" />
                      <span>Chronological Timeline ({filteredInspections.length} Audits)</span>
                    </h2>
                    <span className="text-xs text-charcoal/45">Newest audits shown first</span>
                  </div>

                  <div className="space-y-3">
                    {filteredInspections.map((insp) => {
                      // Find associated findings for this inspection
                      const relatedFindings = findings.filter((f) => f.inspectionId === insp.id);

                      return (
                        <Card
                          key={insp.id}
                          hover
                          className="p-4 sm:p-5 border-charcoal/8 bg-white/95 transition-all flex flex-col gap-3 cursor-pointer"
                          onClick={() => setSelectedInspectionForDetails(insp)}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-mint/50 flex items-center justify-center text-forest shrink-0 mt-0.5">
                                {getIllustration(insp.facilityType)}
                              </div>
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/7 text-charcoal">
                                    {insp.facilityCode}
                                  </span>
                                  <StatusBadge status={insp.outcomeStatus} size="sm" />
                                  <Badge size="sm" color="forest" className="capitalize text-[10px]">
                                    {insp.facilityType.replace('_', ' ')}
                                  </Badge>
                                  <span className="text-xs text-charcoal/40 font-mono hidden md:inline">
                                    #{insp.id}
                                  </span>
                                </div>

                                <h3 className="text-base font-serif font-bold text-charcoal truncate">
                                  {insp.facilityName}
                                </h3>

                                <p className="text-xs text-charcoal/60 flex items-center gap-1 truncate">
                                  <Building size={12} className="text-forest shrink-0" />
                                  <span className="font-medium text-charcoal/80">{insp.schoolName}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-charcoal/6">
                              <div className="flex items-center gap-1 text-xs text-charcoal/55">
                                <Calendar size={13} className="text-forest" />
                                <span className="font-semibold text-charcoal">{insp.inspectionDate}</span>
                                <Clock size={12} className="ml-1 text-charcoal/40" />
                                <span>{insp.inspectionTime}</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-[11px] text-charcoal/60 flex items-center gap-1">
                                  <User size={12} className="text-charcoal/40" />
                                  <span>{insp.inspectorName}</span>
                                </span>
                                {insp.photos && insp.photos.length > 0 && (
                                  <Badge size="sm" color="mint" className="text-[10px]">
                                    <Camera size={10} />
                                    <span>{insp.photos.length}</span>
                                  </Badge>
                                )}
                                <ArrowRight size={14} className="text-forest hidden sm:inline" />
                              </div>
                            </div>
                          </div>

                          {/* Determination Reason & Failed Items Snippet */}
                          <div className="pt-2 border-t border-charcoal/6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <p className="text-charcoal/70 italic line-clamp-1">
                              "{insp.statusReason}"
                            </p>

                            {relatedFindings.length > 0 && (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[11px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                                  <AlertTriangle size={12} />
                                  {relatedFindings.length} issue(s) flagged:
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {relatedFindings.map((f) => (
                                    <span
                                      key={f.id}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                        f.severity === 'critical'
                                          ? 'bg-red-100 text-red-800'
                                          : f.severity === 'high'
                                          ? 'bg-amber-100 text-amber-900'
                                          : 'bg-yellow-100 text-yellow-900'
                                      }`}
                                    >
                                      {f.severity}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ) : hasActiveFilters ? (
                <Card className="py-14 px-6 text-center space-y-4 max-w-lg mx-auto bg-white/70">
                  <div className="w-12 h-12 rounded-full bg-ivory border border-charcoal/10 flex items-center justify-center mx-auto text-charcoal/40">
                    <Search size={22} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-lg text-charcoal">
                      No matching inspections found
                    </h3>
                    <p className="text-xs text-charcoal/55 leading-relaxed">
                      No audit records match your current filter parameters. Try clearing search filters.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<RotateCcw size={14} />}
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </Button>
                </Card>
              ) : (
                <Card className="py-16 px-6 text-center space-y-5 max-w-md mx-auto bg-white/70">
                  <div className="w-16 h-16 rounded-2xl bg-mint/50 flex items-center justify-center mx-auto text-forest">
                    <ClipboardCheck size={42} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-serif font-bold text-xl text-charcoal">
                      No inspections recorded yet
                    </h3>
                    <p className="text-xs text-charcoal/60 leading-relaxed">
                      Start your first mobile checklist audit to verify water availability, sanitation cleanliness and physical facility uptime.
                    </p>
                  </div>
                  {role !== 'maintenance' && (
                    <Button
                      size="md"
                      leftIcon={<Plus size={16} />}
                      onClick={() => setIsAuditing(true)}
                    >
                      Start First Inspection
                    </Button>
                  )}
                </Card>
              )}

            </div>
          )}

          {/* ══════════ TAB 2: ISSUE TRACKING & FINDINGS ══════════ */}
          {activeTab === 'findings' && (
            <div className="space-y-6">

              {/* Severity Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <Card className="p-3.5 bg-red-50/70 border-red-200">
                  <div className="flex items-center gap-1.5 text-xs text-red-800 font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                    <span>Critical</span>
                  </div>
                  <p className="text-2xl font-serif font-bold text-red-900 mt-1">
                    {criticalCount}
                  </p>
                  <p className="text-[11px] text-red-700/80">Immediate attention</p>
                </Card>

                <Card className="p-3.5 bg-amber-50/70 border-amber-200">
                  <div className="flex items-center gap-1.5 text-xs text-amber-800 font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    <span>High</span>
                  </div>
                  <p className="text-2xl font-serif font-bold text-amber-900 mt-1">
                    {highCount}
                  </p>
                  <p className="text-[11px] text-amber-700/80">Urgent hygiene risks</p>
                </Card>

                <Card className="p-3.5 bg-yellow-50/70 border-yellow-200">
                  <div className="flex items-center gap-1.5 text-xs text-yellow-800 font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-yellow-600" />
                    <span>Medium</span>
                  </div>
                  <p className="text-2xl font-serif font-bold text-yellow-900 mt-1">
                    {mediumCount}
                  </p>
                  <p className="text-[11px] text-yellow-700/80">Maintenance needed</p>
                </Card>

                <Card className="p-3.5 bg-mint/30 border-forest/20">
                  <div className="flex items-center gap-1.5 text-xs text-forest font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-forest" />
                    <span>Low</span>
                  </div>
                  <p className="text-2xl font-serif font-bold text-forest mt-1">
                    {lowCount}
                  </p>
                  <p className="text-[11px] text-forest/80">Minor monitoring</p>
                </Card>

                <Card className="p-3.5 bg-white/80 border-charcoal/8 col-span-2 sm:col-span-1">
                  <p className="text-xs text-charcoal/50 font-medium">Unresolved Total</p>
                  <p className="text-2xl font-serif font-bold text-charcoal mt-1">
                    {totalOpenFindings}
                  </p>
                  <p className="text-[11px] text-charcoal/45">Pending resolution</p>
                </Card>
              </div>

              {/* Search & Issue Filter Bar */}
              <Card className="p-4 sm:p-5 bg-white/90 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  
                  <div className="sm:col-span-4">
                    <Input
                      placeholder="Search by school, facility, finding description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      leftIcon={<Search size={16} />}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <select
                      value={selectedSeverityFilter}
                      onChange={(e) => setSelectedSeverityFilter(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                      aria-label="Filter by severity"
                    >
                      <option value="ALL">All Severities</option>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={selectedFollowUpFilter}
                      onChange={(e) => setSelectedFollowUpFilter(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                      aria-label="Filter by follow-up status"
                    >
                      <option value="ALL">All Follow-up Statuses</option>
                      <option value="open">Open (Action Needed)</option>
                      <option value="under_review">Under Review</option>
                      <option value="acknowledged">Acknowledged</option>
                      <option value="resolved">Resolved (Closed)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={selectedSchoolFilter}
                      onChange={(e) => setSelectedSchoolFilter(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                      aria-label="Filter by school"
                    >
                      <option value="ALL">All Schools ({schools.length})</option>
                      {schools.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* Second filter row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-charcoal/8 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <ListFilter size={13} className="text-forest" />
                      <span className="text-charcoal/50 font-medium">Facility Category:</span>
                      <select
                        value={selectedCategoryFilter}
                        onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                        className="h-8 px-2 bg-white border border-charcoal/15 rounded-lg text-charcoal text-xs focus:outline-none focus:ring-1 focus:ring-forest"
                      >
                        <option value="ALL">All Categories</option>
                        <option value="drinking_water">Drinking Water</option>
                        <option value="handwashing">Handwashing</option>
                        <option value="toilet">Toilets</option>
                        <option value="water_tank">Water Storage</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-charcoal/50 font-medium">Reported:</span>
                      <div className="inline-flex rounded-lg border border-charcoal/15 p-0.5 bg-ivory">
                        {(['ALL', '7_DAYS', '30_DAYS', '90_DAYS'] as DateRangePreset[]).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDateRangeFilter(preset)}
                            className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                              dateRangeFilter === preset
                                ? 'bg-white text-forest shadow-xs'
                                : 'text-charcoal/60 hover:text-charcoal'
                            }`}
                          >
                            {preset === 'ALL'
                              ? 'All'
                              : preset === '7_DAYS'
                              ? '7d'
                              : preset === '30_DAYS'
                              ? '30d'
                              : '90d'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 text-forest hover:underline font-medium cursor-pointer"
                    >
                      <RotateCcw size={12} />
                      <span>Reset filters</span>
                    </button>
                  )}
                </div>
              </Card>

              {/* Historical Integrity Note */}
              <div className="p-3 bg-mint/15 border border-forest/15 rounded-xl text-xs text-charcoal/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Info size={15} className="text-forest shrink-0" />
                  <span>
                    <strong>Audit Integrity:</strong> Findings are derived deterministically from verified checklist responses. Updating follow-up status tracks administrative action without modifying historical inspection evidence.
                  </span>
                </div>
              </div>

              {/* Findings Cards List */}
              {filteredFindings.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-serif font-bold text-charcoal uppercase tracking-wider">
                      Identified Findings ({filteredFindings.length})
                    </h2>
                    <span className="text-xs text-charcoal/45">
                      Ranked by report date & severity
                    </span>
                  </div>

                  <div className="space-y-3">
                    {filteredFindings.map((finding) => (
                      <Card
                        key={finding.id}
                        hover
                        className="p-4 sm:p-5 border-charcoal/8 bg-white/95 transition-all space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-peach/40 flex items-center justify-center text-forest shrink-0 mt-0.5">
                              {getIllustration(finding.facilityType)}
                            </div>
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                {getSeverityBadge(finding.severity)}
                                {getFollowUpStatusBadge(finding.followUpStatus)}
                                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/7 text-charcoal">
                                  {finding.facilityCode}
                                </span>
                                <Badge size="sm" color="forest" className="capitalize text-[10px]">
                                  {finding.facilityType.replace('_', ' ')}
                                </Badge>
                              </div>

                              <h3 className="text-base font-serif font-bold text-charcoal">
                                {finding.questionText}
                              </h3>

                              <p className="text-xs text-charcoal/60 flex items-center gap-2">
                                <span className="font-semibold text-charcoal/80">{finding.facilityName}</span>
                                <span>&bull;</span>
                                <span className="flex items-center gap-1">
                                  <Building size={11} className="text-forest" />
                                  {finding.schoolName}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-charcoal/6">
                            <div className="flex items-center gap-1 text-xs text-charcoal/55">
                              <Calendar size={13} className="text-forest" />
                              <span>{finding.dateReported}</span>
                            </div>
                            <span className="text-[11px] text-charcoal/50 flex items-center gap-1">
                              <User size={11} />
                              <span>{finding.inspectorName}</span>
                            </span>
                          </div>
                        </div>

                        {/* Description & Action Footer */}
                        <div className="pt-2 border-t border-charcoal/6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <p className="text-charcoal/70 italic line-clamp-1">
                            "{finding.description}"
                          </p>

                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                const original = inspections.find((i) => i.id === finding.inspectionId);
                                if (original) setSelectedInspectionForDetails(original);
                              }}
                              className="text-xs text-charcoal/65 hover:text-charcoal"
                            >
                              <span>Original Audit</span>
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedFindingForDetails(finding)}
                              className="text-xs gap-1"
                            >
                              <span>Manage Issue</span>
                              <ArrowRight size={12} />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : hasActiveFilters ? (
                <Card className="py-14 px-6 text-center space-y-4 max-w-lg mx-auto bg-white/70">
                  <div className="w-12 h-12 rounded-full bg-ivory border border-charcoal/10 flex items-center justify-center mx-auto text-charcoal/40">
                    <Search size={22} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-lg text-charcoal">
                      No matching findings found
                    </h3>
                    <p className="text-xs text-charcoal/55 leading-relaxed">
                      No issue findings match your current severity or follow-up filters.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<RotateCcw size={14} />}
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </Button>
                </Card>
              ) : (
                <Card className="py-16 px-6 text-center space-y-4 max-w-md mx-auto bg-white/70">
                  <div className="w-16 h-16 rounded-2xl bg-mint/50 flex items-center justify-center mx-auto text-forest">
                    <CheckCircle2 size={42} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-serif font-bold text-xl text-charcoal">
                      No active issues or findings
                    </h3>
                    <p className="text-xs text-charcoal/60 leading-relaxed">
                      All inspected facilities are operating within nominal health and sanitation parameters without reported checklist failures.
                    </p>
                  </div>
                </Card>
              )}

            </div>
          )}

        </div>
      )}

      {/* ─── Detail Modals ─── */}
      <InspectionDetailModal
        inspection={selectedInspectionForDetails}
        onClose={() => setSelectedInspectionForDetails(null)}
        onSelectFinding={(finding) => {
          setSelectedInspectionForDetails(null);
          setSelectedFindingForDetails(finding);
        }}
      />

      <FindingDetailModal
        finding={selectedFindingForDetails}
        onClose={() => setSelectedFindingForDetails(null)}
        onViewInspection={(inspectionId) => {
          setSelectedFindingForDetails(null);
          const insp = inspections.find((i) => i.id === inspectionId);
          if (insp) setSelectedInspectionForDetails(insp);
        }}
      />

    </div>
  );
}
