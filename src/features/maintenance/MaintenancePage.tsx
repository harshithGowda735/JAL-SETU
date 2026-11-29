import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useMaintenance } from './MaintenanceContext';
import type { MaintenanceRequest, MaintenancePriority, MaintenanceStatus } from './types';
import { STATUS_LABELS } from './statusLifecycle';
import { Button, Card, Badge, Input } from '@/components/ui';
import { CreateMaintenanceRequestModal } from './CreateMaintenanceRequestModal';
import { MaintenanceDetailModal } from './MaintenanceDetailModal';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
  SchoolIllustration,
} from '@/assets/illustrations';
import {
  Wrench,
  Plus,
  Search,
  Calendar,
  User,
  Building,
  RotateCcw,
  Clock,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Filter,
  Check,
  AlertTriangle,
  History,
  TrendingDown,
} from 'lucide-react';

interface MaintenancePageProps {
  /** If true, locks view to technician's assigned tasks (for /work route) */
  dedicatedStaffWorkspace?: boolean;
}

export function MaintenancePage({ dedicatedStaffWorkspace = false }: MaintenancePageProps) {
  const { user, role } = useAuth();
  const { schools } = useSchools();
  const { requests, staffMembers, repeatFailurePatterns } = useMaintenance();

  // Active sub-tab: 'all' vs 'my_work' vs 'repeat_patterns'
  const isTechnician = role === 'maintenance';
  const [activeTab, setActiveTab] = useState<'all' | 'my_work' | 'repeat_patterns'>(
    dedicatedStaffWorkspace || isTechnician ? 'my_work' : 'all'
  );

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedRequestForDetail, setSelectedRequestForDetail] = useState<MaintenanceRequest | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState<string>('ALL');
  const [selectedStaffFilter, setSelectedStaffFilter] = useState<string>('ALL');

  // Determine school scoping for school_admin
  const adminSchoolId = useMemo(() => {
    if (role === 'school_admin' && user?.schoolName) {
      return schools.find((s) => s.name.toLowerCase() === user.schoolName?.toLowerCase())?.id;
    }
    return undefined;
  }, [role, user?.schoolName, schools]);

  // Filtered requests
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      // 1. Tab filter: 'my_work' filters to current user's assigned staff ID
      if (activeTab === 'my_work') {
        if (req.assignedStaffId !== user?.id) return false;
      }

      // 2. Role scoping: School Admin only sees their campus
      if (role === 'school_admin' && adminSchoolId && req.schoolId !== adminSchoolId) {
        return false;
      }

      // 3. Search query
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        req.title.toLowerCase().includes(q) ||
        req.id.toLowerCase().includes(q) ||
        req.facilityName.toLowerCase().includes(q) ||
        req.facilityCode.toLowerCase().includes(q) ||
        req.schoolName.toLowerCase().includes(q) ||
        (req.assignedStaffName && req.assignedStaffName.toLowerCase().includes(q));

      // 4. Dropdown filters
      const matchesPriority =
        selectedPriorityFilter === 'ALL' || req.priority === selectedPriorityFilter;

      const matchesStatus =
        selectedStatusFilter === 'ALL' || req.status === selectedStatusFilter;

      const matchesSchool =
        selectedSchoolFilter === 'ALL' || req.schoolId === selectedSchoolFilter;

      const matchesStaff =
        selectedStaffFilter === 'ALL' || req.assignedStaffId === selectedStaffFilter;

      return matchesSearch && matchesPriority && matchesStatus && matchesSchool && matchesStaff;
    });
  }, [
    requests,
    activeTab,
    user?.id,
    role,
    adminSchoolId,
    searchQuery,
    selectedPriorityFilter,
    selectedStatusFilter,
    selectedSchoolFilter,
    selectedStaffFilter,
  ]);

  // Metric counters
  const criticalCount = useMemo(
    () => requests.filter((r) => r.priority === 'critical' && r.status !== 'resolved').length,
    [requests]
  );
  const inProgressCount = useMemo(
    () => requests.filter((r) => r.status === 'in_progress').length,
    [requests]
  );
  const pendingVerificationCount = useMemo(
    () => requests.filter((r) => r.status === 'completed').length,
    [requests]
  );
  const myAssignedCount = useMemo(
    () => requests.filter((r) => r.assignedStaffId === user?.id && r.status !== 'resolved').length,
    [requests, user?.id]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedPriorityFilter !== 'ALL' ||
    selectedStatusFilter !== 'ALL' ||
    selectedSchoolFilter !== 'ALL' ||
    selectedStaffFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedPriorityFilter('ALL');
    setSelectedStatusFilter('ALL');
    setSelectedSchoolFilter('ALL');
    setSelectedStaffFilter('ALL');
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

  const getPriorityBadge = (priority: MaintenancePriority) => {
    switch (priority) {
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

  const getStatusBadge = (status: MaintenanceStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-charcoal/10 text-charcoal border border-charcoal/20">
            Open Pool
          </span>
        );
      case 'assigned':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
            Assigned
          </span>
        );
      case 'acknowledged':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200">
            Acknowledged
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300">
            <Clock size={10} className="animate-spin" />
            In Progress
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-300">
            Pending Verify
          </span>
        );
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-100 text-teal-800 border border-teal-300">
            <ShieldCheck size={10} />
            Verified
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-mint text-forest border border-forest/30">
            <CheckCircle2 size={10} />
            Resolved
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-14">
      
      {/* ─── Page Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-forest uppercase tracking-wider">
              {dedicatedStaffWorkspace || isTechnician
                ? 'Field Technician Workbench'
                : 'Maintenance & Repair Dispatch'}
            </span>
            <span className="text-charcoal/30">&bull;</span>
            <Badge size="sm" color="forest" dot>
              {role.replace('_', ' ')}
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            {dedicatedStaffWorkspace || isTechnician
              ? 'Assigned Maintenance Work Orders'
              : 'WASH Maintenance Operations'}
          </h1>
          <p className="text-sm text-charcoal/60 mt-0.5">
            Convert field audit findings into dispatched work orders, track repair progress, and verify completed maintenance.
          </p>
        </div>

        {/* Create Request Action (Org Admin & School Admin only) */}
        {role !== 'maintenance' && (
          <Button
            size="md"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsCreateModalOpen(true)}
            className="shrink-0"
          >
            Create Work Request
          </Button>
        )}
      </div>

      {/* ─── Metric Strip ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3.5 bg-red-50/70 border-red-200">
          <div className="flex items-center gap-1.5 text-xs text-red-800 font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
            <span>Critical Emergency</span>
          </div>
          <p className="text-2xl font-serif font-bold text-red-900 mt-1">
            {criticalCount}
          </p>
          <p className="text-[11px] text-red-700/80">Immediate attention</p>
        </Card>

        <Card className="p-3.5 bg-amber-50/70 border-amber-200">
          <div className="flex items-center gap-1.5 text-xs text-amber-800 font-bold uppercase tracking-wider">
            <Clock size={12} className="text-amber-700" />
            <span>Active In Progress</span>
          </div>
          <p className="text-2xl font-serif font-bold text-amber-900 mt-1">
            {inProgressCount}
          </p>
          <p className="text-[11px] text-amber-700/80">On-site repairs underway</p>
        </Card>

        <Card className="p-3.5 bg-purple-50/70 border-purple-200">
          <div className="flex items-center gap-1.5 text-xs text-purple-900 font-bold uppercase tracking-wider">
            <ShieldCheck size={12} className="text-purple-700" />
            <span>Pending Verification</span>
          </div>
          <p className="text-2xl font-serif font-bold text-purple-950 mt-1">
            {pendingVerificationCount}
          </p>
          <p className="text-[11px] text-purple-700/80">Awaiting admin sign-off</p>
        </Card>

        <Card className="p-3.5 bg-white/80 border-charcoal/8">
          <div className="flex items-center gap-1.5 text-xs text-forest font-bold uppercase tracking-wider">
            <History size={12} className="text-forest" />
            <span>Repeat Pattern Alerts</span>
          </div>
          <p className="text-2xl font-serif font-bold text-charcoal mt-1">
            {repeatFailurePatterns.length}
          </p>
          <p className="text-[11px] text-charcoal/50">Chronic failure clusters</p>
        </Card>
      </div>

      {/* ─── Tab Switcher ─── */}
      {!dedicatedStaffWorkspace && (
        <div className="flex items-center gap-2 border-b border-charcoal/10 pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-serif text-sm font-bold transition-colors cursor-pointer border-b-2 ${
              activeTab === 'all'
                ? 'border-forest text-forest bg-white/60'
                : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
            }`}
          >
            <Wrench size={16} />
            <span>All Work Orders</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-charcoal/10 text-charcoal font-sans font-semibold">
              {requests.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my_work')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-serif text-sm font-bold transition-colors cursor-pointer border-b-2 ${
              activeTab === 'my_work'
                ? 'border-forest text-forest bg-white/60'
                : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
            }`}
          >
            <User size={16} />
            <span>My Assigned Tasks</span>
            {myAssignedCount > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-forest text-mint font-sans font-semibold">
                {myAssignedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('repeat_patterns')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-serif text-sm font-bold transition-colors cursor-pointer border-b-2 ${
              activeTab === 'repeat_patterns'
                ? 'border-forest text-forest bg-white/60'
                : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
            }`}
          >
            <TrendingDown size={16} />
            <span>Repeat Failure Patterns</span>
            {repeatFailurePatterns.length > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-900 font-sans font-semibold">
                {repeatFailurePatterns.length}
              </span>
            )}
          </button>
        </div>
      )}

      {/* ══════════ TAB 3: REPEAT FAILURES & PATTERN ALERTS ══════════ */}
      {activeTab === 'repeat_patterns' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-charcoal/80 flex items-start gap-2.5">
            <AlertTriangle size={16} className="text-amber-800 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-950">Historical Repeat Failure Detection</p>
              <p className="text-[11px] text-charcoal/70 leading-relaxed mt-0.5">
                The patterns below identify specific facility assets that have experienced the same checklist deficiency across multiple historical audits. Pattern detection is derived strictly from verified inspection logs to guide preventative maintenance decisions.
              </p>
            </div>
          </div>

          {repeatFailurePatterns.length > 0 ? (
            <div className="space-y-3">
              {repeatFailurePatterns.map((pat) => (
                <Card
                  key={pat.id}
                  hover
                  className="p-4 sm:p-5 border-charcoal/8 bg-white/95 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-peach/40 flex items-center justify-center text-forest shrink-0 mt-0.5">
                        {getIllustration(pat.facilityType)}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                            <History size={11} />
                            {pat.occurrenceCount}x Repeat Defect
                          </span>
                          {getPriorityBadge(pat.severity as MaintenancePriority)}
                          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/7 text-charcoal">
                            {pat.facilityCode}
                          </span>
                        </div>

                        <h3 className="text-base font-serif font-bold text-charcoal">
                          {pat.questionText}
                        </h3>

                        <p className="text-xs text-charcoal/60 flex items-center gap-2">
                          <span className="font-semibold text-charcoal/80">{pat.facilityName}</span>
                          <span>&bull;</span>
                          <span className="flex items-center gap-1">
                            <Building size={11} className="text-forest" />
                            {pat.schoolName}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-charcoal/6">
                      <div className="text-xs text-charcoal/60 flex items-center gap-1">
                        <Calendar size={12} className="text-forest" />
                        <span>Audit Dates:</span>
                        <span className="font-semibold text-charcoal">{pat.datesReported.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-charcoal/50">Maintenance Status:</span>
                        <span className={`font-semibold capitalize ${
                          pat.currentMaintenanceStatus === 'resolved'
                            ? 'text-forest'
                            : pat.currentMaintenanceStatus === 'no_active_request'
                            ? 'text-red-700'
                            : 'text-amber-800'
                        }`}>
                          {pat.currentMaintenanceStatus.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-charcoal/6 flex items-center justify-between text-xs">
                    <span className="text-charcoal/55 italic text-[11px]">
                      Historical chronic pattern detected &bull; Recommended: Review root-cause component wear
                    </span>
                    {pat.activeRequestId ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const req = requests.find((r) => r.id === pat.activeRequestId);
                          if (req) setSelectedRequestForDetail(req);
                        }}
                        className="text-xs gap-1"
                      >
                        <span>Open Active Work Order</span>
                        <ArrowRight size={12} />
                      </Button>
                    ) : role !== 'maintenance' ? (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="text-xs gap-1"
                      >
                        <Plus size={12} />
                        <span>Dispatch Preventive Work Order</span>
                      </Button>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="py-16 px-6 text-center space-y-4 max-w-md mx-auto bg-white/70">
              <div className="w-16 h-16 rounded-2xl bg-mint/50 flex items-center justify-center mx-auto text-forest">
                <CheckCircle2 size={42} />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif font-bold text-xl text-charcoal">
                  Zero Repeat Failures Detected
                </h3>
                <p className="text-xs text-charcoal/60 leading-relaxed">
                  No facilities across the monitored campuses exhibit repeated chronic failures on identical checklist items.
                </p>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ══════════ TABS 1 & 2: WORK ORDER LISTS ══════════ */}
      {activeTab !== 'repeat_patterns' && (
        <div className="space-y-6">
          {/* ─── Search & Filters Bar ─── */}
          <Card className="p-4 sm:p-5 bg-white/90 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              
              <div className="sm:col-span-5">
                <Input
                  placeholder="Search by ID, title, facility, code, school or technician..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search size={16} />}
                />
              </div>

              <div className="sm:col-span-2">
                <select
                  value={selectedPriorityFilter}
                  onChange={(e) => setSelectedPriorityFilter(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  aria-label="Filter by priority"
                >
                  <option value="ALL">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  aria-label="Filter by status"
                >
                  <option value="ALL">All Statuses</option>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <select
                  value={selectedSchoolFilter}
                  onChange={(e) => setSelectedSchoolFilter(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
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
              <div className="flex items-center gap-2">
                <Filter size={13} className="text-forest" />
                <span className="text-charcoal/50 font-medium">Technician:</span>
                <select
                  value={selectedStaffFilter}
                  onChange={(e) => setSelectedStaffFilter(e.target.value)}
                  className="h-8 px-2 bg-white border border-charcoal/15 rounded-lg text-charcoal text-xs focus:outline-none focus:ring-1 focus:ring-forest"
                >
                  <option value="ALL">All Technicians</option>
                  {staffMembers.map((sm) => (
                    <option key={sm.id} value={sm.id}>
                      {sm.name}
                    </option>
                  ))}
                </select>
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

          {/* ─── Request Cards List ─── */}
          {filteredRequests.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-serif font-bold text-charcoal uppercase tracking-wider">
                  {activeTab === 'my_work' ? 'My Assigned Work' : 'Dispatched Requests'} ({filteredRequests.length})
                </h2>
                <span className="text-xs text-charcoal/45">
                  Ranked by priority & dispatch date
                </span>
              </div>

              <div className="space-y-3">
                {filteredRequests.map((req) => {
                  const isOverdue =
                    req.dueDate && new Date(req.dueDate) < new Date() && req.status !== 'resolved';

                  return (
                    <Card
                      key={req.id}
                      hover
                      className="p-4 sm:p-5 border-charcoal/8 bg-white/95 transition-all space-y-3 cursor-pointer"
                      onClick={() => setSelectedRequestForDetail(req)}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-forest/10 flex items-center justify-center text-forest shrink-0 mt-0.5">
                            {getIllustration(req.facilityType)}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {getPriorityBadge(req.priority)}
                              {getStatusBadge(req.status)}
                              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/7 text-charcoal">
                                #{req.id}
                              </span>
                              <span className="text-[11px] font-mono text-charcoal/60">
                                {req.facilityCode}
                              </span>
                              <Badge size="sm" color="forest" className="capitalize text-[10px]">
                                {req.facilityType.replace('_', ' ')}
                              </Badge>
                              {(req.reworkCount ?? 0) > 0 && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-900 border border-amber-300">
                                  Rework #{req.reworkCount}
                                </span>
                              )}
                            </div>

                            <h3 className="text-base font-serif font-bold text-charcoal">
                              {req.title}
                            </h3>

                            <p className="text-xs text-charcoal/60 flex items-center gap-2">
                              <span className="font-semibold text-charcoal/80">{req.facilityName}</span>
                              <span>&bull;</span>
                              <span className="flex items-center gap-1 font-medium text-charcoal/70">
                                <Building size={11} className="text-forest" />
                                {req.schoolName}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-charcoal/6">
                          <div className="flex items-center gap-1 text-xs">
                            <Calendar size={13} className="text-forest" />
                            <span className="text-charcoal/60">Target:</span>
                            <span className={`font-semibold ${isOverdue ? 'text-red-700' : 'text-charcoal'}`}>
                              {req.dueDate || 'Standard'}
                            </span>
                            {isOverdue && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-red-100 text-red-800">
                                Overdue
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-charcoal/60">
                            <User size={12} className="text-forest" />
                            <span className="font-medium">
                              {req.assignedStaffName || 'Unassigned'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Description Excerpt & Action Footer */}
                      <div className="pt-2 border-t border-charcoal/6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <p className="text-charcoal/70 italic line-clamp-1">
                          "{req.description}"
                        </p>

                        <div className="flex items-center gap-2 shrink-0">
                          {req.workUpdates.length > 0 && (
                            <span className="text-[11px] text-charcoal/50 flex items-center gap-1">
                              <Clock size={11} />
                              <span>{req.workUpdates.length} update(s)</span>
                            </span>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRequestForDetail(req);
                            }}
                            className="text-xs gap-1"
                          >
                            <span>Manage Work Order</span>
                            <ArrowRight size={12} />
                          </Button>
                        </div>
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
                  No matching work orders found
                </h3>
                <p className="text-xs text-charcoal/55 leading-relaxed">
                  No maintenance requests match your current filters. Try resetting search criteria.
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
                <Check size={42} />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif font-bold text-xl text-charcoal">
                  {activeTab === 'my_work' ? 'No pending tasks assigned' : 'No maintenance requests open'}
                </h3>
                <p className="text-xs text-charcoal/60 leading-relaxed">
                  {activeTab === 'my_work'
                    ? 'You currently have zero pending work orders. New work will appear here once dispatched by campus administrators.'
                    : 'All WASH facilities are operating nominally with zero pending repair tickets.'}
                </p>
              </div>
              {role !== 'maintenance' && (
                <Button
                  size="md"
                  leftIcon={<Plus size={16} />}
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  Create First Work Request
                </Button>
              )}
            </Card>
          )}
        </div>
      )}

      {/* ─── Modals ─── */}
      <CreateMaintenanceRequestModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={(id) => {
          const created = requests.find((r) => r.id === id);
          if (created) setSelectedRequestForDetail(created);
        }}
      />

      <MaintenanceDetailModal
        request={selectedRequestForDetail}
        onClose={() => setSelectedRequestForDetail(null)}
      />

    </div>
  );
}
