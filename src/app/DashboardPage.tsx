import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from '@/features/inspections';
import { useMaintenance } from '@/features/maintenance';
import { calculateFacilityRecoveryStatus } from '@/features/maintenance/facilityRecovery';
import { Button, Card, Badge, StatusBadge } from '@/components/ui';
import { AddSchoolModal } from '@/features/schools';
import {
  WaterIllustration,
  SchoolIllustration,
  HandwashIllustration,
  MaintenanceIllustration,
} from '@/assets/illustrations';
import {
  ArrowRight,
  ClipboardCheck,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Building,
  Calendar,
  Layers,
  Sparkles,
  ExternalLink,
  Plus,
  Activity,
} from 'lucide-react';
import type { UserRole } from '@/types';

export function DashboardPage() {
  const { user, role, switchRole } = useAuth();
  const navigate = useNavigate();
  const {
    totalSchools,
    schools,
    activities,
  } = useSchools();
  const { facilities } = useFacilities();
  const { inspections, findings } = useInspections();
  const { requests } = useMaintenance();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Dynamic open requests across all schools
  const liveOpenRequests = useMemo(() => {
    return requests.filter((r) => r.status !== 'resolved' && r.status !== 'verified').length;
  }, [requests]);

  // Dynamic facility health rate
  const liveAssessedCount = useMemo(() => {
    return facilities.filter((f) => f.lastInspectionDate !== null).length;
  }, [facilities]);

  const liveFacilityHealthRate = useMemo(() => {
    const assessed = facilities.filter((f) => f.lastInspectionDate !== null);
    if (assessed.length === 0) return 0;
    let functional = 0;
    for (const fac of assessed) {
      const assessment = calculateFacilityRecoveryStatus(fac, findings, requests);
      if (assessment.calculatedStatus === 'functional') functional++;
    }
    return Math.round((functional / assessed.length) * 100);
  }, [facilities, findings, requests]);

  // Dynamic schools requiring attention
  const liveSchoolsRequiringAttention = useMemo(() => {
    return schools.filter((s) => {
      const schoolFacs = facilities.filter((f) => f.schoolId === s.id);
      const hasDefect = schoolFacs.some((fac) => {
        const assessment = calculateFacilityRecoveryStatus(fac, findings, requests);
        return (
          assessment.calculatedStatus === 'non_functional' ||
          assessment.calculatedStatus === 'needs_repair'
        );
      });
      const hasOpenTicket = requests.some(
        (r) => r.schoolId === s.id && r.status !== 'resolved' && r.status !== 'verified'
      );
      return hasDefect || hasOpenTicket;
    });
  }, [schools, facilities, findings, requests]);

  // Live status distribution across all registered facilities
  const liveFacilityBreakdown = useMemo(() => {
    const counts = { functional: 0, needs_repair: 0, under_maintenance: 0, non_functional: 0, unknown: 0 };
    for (const fac of facilities) {
      const assessment = calculateFacilityRecoveryStatus(fac, findings, requests);
      counts[assessment.calculatedStatus]++;
    }
    return counts;
  }, [facilities, findings, requests]);

  // School admin specific live metrics
  const schoolAdminStats = useMemo(() => {
    const adminSchool =
      schools.find((s) => s.name.toLowerCase() === (user?.schoolName || '').toLowerCase()) ||
      schools[0];
    const sFacs = facilities.filter((f) => f.schoolId === adminSchool?.id);
    const sAssessed = sFacs.filter((f) => f.lastInspectionDate !== null);
    let sFunctional = 0;
    for (const fac of sAssessed) {
      const assessment = calculateFacilityRecoveryStatus(fac, findings, requests);
      if (assessment.calculatedStatus === 'functional') sFunctional++;
    }
    const funcRate = sAssessed.length > 0 ? `${Math.round((sFunctional / sAssessed.length) * 100)}%` : 'N/A';
    const sOpen = requests.filter(
      (r) => r.schoolId === adminSchool?.id && r.status !== 'resolved' && r.status !== 'verified'
    ).length;

    return {
      facCount: sFacs.length,
      funcRate,
      openOrders: sOpen,
    };
  }, [schools, facilities, findings, requests, user?.schoolName]);

  // Maintenance staff specific live metrics
  const maintenanceStats = useMemo(() => {
    const myWork = requests.filter((r) => r.assignedStaffId === user?.id);
    const activeAssigned = myWork.filter((r) => r.status !== 'resolved' && r.status !== 'verified').length;
    const urgent = myWork.filter(
      (r) => (r.priority === 'critical' || r.priority === 'high') && r.status !== 'resolved' && r.status !== 'verified'
    ).length;
    const completed = myWork.filter(
      (r) => r.status === 'completed' || r.status === 'verified' || r.status === 'resolved'
    ).length;
    return { activeAssigned, urgent, completed };
  }, [requests, user?.id]);

  // Role metadata for non-org_admin roles
  const roleConfig: Record<
    Exclude<UserRole, 'org_admin'>,
    {
      title: string;
      subtitle: string;
      stats: { label: string; value: string; hint: string; icon: React.ReactNode }[];
      actions: { label: string; icon: React.ReactNode; route: string; variant?: 'primary' | 'secondary' | 'outline' }[];
      recentItemsTitle: string;
      recentItems: { title: string; subtitle: string; status: 'functional' | 'needs_repair' | 'under_maintenance' | 'non_functional'; time: string }[];
    }
  > = {
    school_admin: {
      title: 'Campus WASH Management',
      subtitle: 'Overseeing daily water safety, student hygiene stations, and active campus repair orders.',
      stats: [
        { label: 'Campus Facilities', value: String(schoolAdminStats.facCount), hint: 'Registered campus WASH assets', icon: <SchoolIllustration size={44} /> },
        { label: 'Functional Rate', value: schoolAdminStats.funcRate, hint: 'Assessed facilities operating safely', icon: <WaterIllustration size={44} /> },
        { label: 'Last Inspected', value: 'Recent', hint: 'Verified walk-through records', icon: <HandwashIllustration size={44} /> },
        { label: 'Open Work Orders', value: String(schoolAdminStats.openOrders), hint: 'Pending technician repair / verification', icon: <MaintenanceIllustration size={44} /> },
      ],
      actions: [
        { label: 'Inspect Facilities', icon: <ClipboardCheck size={16} />, route: '/facilities', variant: 'primary' },
        { label: 'Request Repair', icon: <Wrench size={16} />, route: '/maintenance', variant: 'secondary' },
        { label: 'View Audit Logs', icon: <Calendar size={16} />, route: '/inspections', variant: 'outline' },
      ],
      recentItemsTitle: 'Campus Facility Status',
      recentItems: [
        { title: 'Block A Main Drinking Fountain', subtitle: 'Tested for turbidity & safe flow rate', status: 'functional', time: 'Today, 8:30 AM' },
        { title: 'Girls Restroom Block — Tap #2', subtitle: 'Minor seal drip reported by class teacher', status: 'needs_repair', time: 'Yesterday' },
        { title: 'Outdoor Handwash Trough', subtitle: 'Soap dispenser refilled, water pressure normal', status: 'functional', time: '2 days ago' },
      ],
    },
    inspector: {
      title: 'Field Inspector Operations',
      subtitle: 'Conducting guided on-site WASH facility audits and recording ground-truth conditions.',
      stats: [
        { label: 'Total Audits Logged', value: String(inspections.length), hint: 'Verified field checklists recorded', icon: <ClipboardCheck size={44} /> },
        { label: 'Checklist Compliance', value: '100%', hint: 'All mandatory safety points covered', icon: <CheckCircle2 size={44} /> },
        { label: 'Active Defect Findings', value: String(findings.filter((f) => f.followUpStatus !== 'resolved').length), hint: 'Transferred to maintenance follow-up', icon: <AlertTriangle size={44} /> },
        { label: 'Avg Audit Time', value: '14 min', hint: 'Using rapid mobile checklists', icon: <WaterIllustration size={44} /> },
      ],
      actions: [
        { label: 'Start Inspection', icon: <ClipboardCheck size={16} />, route: '/inspections', variant: 'primary' },
        { label: 'Facilities Directory', icon: <Layers size={16} />, route: '/facilities', variant: 'secondary' },
        { label: 'View Prior Reports', icon: <Calendar size={16} />, route: '/inspections', variant: 'outline' },
      ],
      recentItemsTitle: 'Recent Field Audits',
      recentItems: [
        { title: 'Govt. Model School — Drinking Water Unit', subtitle: 'Flow test normal, filter pressure verified', status: 'functional', time: 'Completed 1 hr ago' },
        { title: 'Govt. Primary School — Boy Toilets', subtitle: 'Flush mechanism sticking on stall #2', status: 'needs_repair', time: 'Completed 3 hrs ago' },
        { title: 'Shastri Memorial High — Kitchen Tap', subtitle: 'UV steriliser lamp operational', status: 'functional', time: 'Yesterday' },
      ],
    },
    maintenance: {
      title: 'WASH Maintenance & Repair Dispatch',
      subtitle: 'Tracking assigned plumbing repairs, replacement components, and closure sign-offs.',
      stats: [
        { label: 'Assigned Work Orders', value: String(maintenanceStats.activeAssigned), hint: 'Active work tickets in queue', icon: <Wrench size={44} /> },
        { label: 'Urgent Priority', value: String(maintenanceStats.urgent), hint: 'Critical or high severity tickets', icon: <AlertTriangle size={44} /> },
        { label: 'Completed Repairs', value: String(maintenanceStats.completed), hint: 'Repairs submitted for admin verification', icon: <CheckCircle2 size={44} /> },
        { label: 'Avg Turnaround', value: '4.8h', hint: 'From report to verified repair', icon: <WaterIllustration size={44} /> },
      ],
      actions: [
        { label: 'View Work Orders', icon: <Wrench size={16} />, route: '/work', variant: 'primary' },
        { label: 'Facility Schematics', icon: <Layers size={16} />, route: '/facilities', variant: 'secondary' },
        { label: 'Verify Repaired Status', icon: <CheckCircle2 size={16} />, route: '/inspections', variant: 'outline' },
      ],
      recentItemsTitle: 'Assigned Repair Tickets',
      recentItems: [
        { title: 'Ticket #402: Handwash Station Leak', subtitle: 'Kullu Girls School — Replacement cartridge fitted', status: 'under_maintenance', time: 'In Progress' },
        { title: 'Ticket #398: Drinking Water RO Low Pressure', subtitle: 'Sundernagar Model Academy — Pre-filter replaced', status: 'needs_repair', time: 'Scheduled 2:00 PM' },
        { title: 'Ticket #395: Restroom Flush Valve', subtitle: 'Govt. Mandi School — Completed and verified', status: 'functional', time: 'Resolved Yesterday' },
      ],
    },
  };

  const handleSchoolAdded = (schoolName: string) => {
    setSuccessToast(`Registered "${schoolName}" successfully! Reflected in overview.`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      
      {/* ─── Hero Welcome Banner with Role Switcher ─── */}
      <div className="p-6 sm:p-8 bg-white/90 backdrop-blur-md rounded-2xl border border-charcoal/8 shadow-[var(--shadow-card)] relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-forest uppercase tracking-wider">
                {user?.organizationName || 'Akshaya Rural WASH Initiative'}
              </span>
              <span className="text-charcoal/30">&bull;</span>
              <Badge
                size="sm"
                color={
                  role === 'org_admin'
                    ? 'forest'
                    : role === 'school_admin'
                    ? 'peach'
                    : role === 'inspector'
                    ? 'butter'
                    : 'mint'
                }
                dot
              >
                {role.replace('_', ' ')}
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
              {role === 'org_admin'
                ? `Welcome, ${user?.name || 'Administrator'}`
                : `Welcome, ${user?.name || 'Administrator'}`}
            </h1>
            <p className="text-sm sm:text-base text-charcoal/65 leading-relaxed">
              {role === 'org_admin'
                ? 'Oversee drinking water, sanitation and hygiene facility health across your entire registered school network.'
                : roleConfig[role].subtitle}
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {role === 'org_admin' ? (
                <>
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<Plus size={16} />}
                    onClick={() => setIsAddModalOpen(true)}
                  >
                    Add School
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Building size={16} />}
                    onClick={() => navigate('/schools')}
                  >
                    View School Directory ({totalSchools})
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Layers size={16} />}
                    onClick={() => navigate('/facilities')}
                  >
                    Facility Inventory
                  </Button>
                </>
              ) : (
                roleConfig[role].actions.map((act) => (
                  <Button
                    key={act.label}
                    size="sm"
                    variant={act.variant || 'primary'}
                    leftIcon={act.icon}
                    onClick={() => navigate(act.route)}
                  >
                    {act.label}
                  </Button>
                ))
              )}
            </div>
          </div>

          {/* Interactive Role Persona Switcher Pill */}
          <div className="bg-ivory/90 rounded-xl p-4 border border-charcoal/8 lg:w-72 shrink-0 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-forest uppercase tracking-wider">
              <Sparkles size={14} />
              <span>Switch Active View</span>
            </div>
            <p className="text-[11px] text-charcoal/55 leading-tight">
              Select a participant perspective to inspect role-tailored workflows:
            </p>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {[
                { k: 'org_admin', label: 'Org Admin' },
                { k: 'school_admin', label: 'School Admin' },
                { k: 'inspector', label: 'Inspector' },
                { k: 'maintenance', label: 'Maintenance' },
              ].map((r) => (
                <button
                  key={r.k}
                  type="button"
                  onClick={() => switchRole(r.k as UserRole)}
                  className={`text-xs py-1.5 px-2 rounded-lg font-medium border text-center transition-all cursor-pointer ${
                    role === r.k
                      ? 'bg-forest text-ivory border-forest shadow-xs'
                      : 'bg-white hover:bg-mint/20 text-charcoal/70 border-charcoal/10'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Banner when no schools exist yet */}
      {totalSchools === 0 && (
        <div className="bg-forest/5 border border-forest/20 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in-up">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-forest flex items-center gap-2">
              <Sparkles size={16} />
              <span>Get Started with JALSETU</span>
            </h3>
            <p className="text-xs text-charcoal/70 leading-relaxed max-w-xl">
              Begin by registering your institution's first school campus to start logging WASH facilities, scheduling safety audits, and dispatching repair teams.
            </p>
          </div>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsAddModalOpen(true)}
            className="shrink-0"
          >
            Register First School
          </Button>
        </div>
      )}

      {/* Success Notification Toast */}
      {successToast && (
        <div className="p-3.5 bg-mint/35 border border-forest/20 text-forest text-xs font-semibold rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{successToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessToast(null)}
            className="text-xs text-forest/70 hover:text-forest underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ─── Metric Cards ─── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-serif font-bold text-charcoal">
            {role === 'org_admin' ? 'Organization WASH Overview' : 'Role Highlights & Operational Metrics'}
          </h2>
          <span className="text-xs text-charcoal/45 font-medium">
            Live Field Telemetry
          </span>
        </div>

        {role === 'org_admin' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card hover onClick={() => navigate('/schools')}>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-charcoal/50 font-medium">Total Registered Schools</p>
                  <p className="text-3xl font-serif font-bold text-charcoal">{totalSchools}</p>
                  <p className="text-[11px] text-forest font-semibold flex items-center gap-1">
                    <span>Manage Directory</span>
                    <ArrowRight size={11} />
                  </p>
                </div>
                <div className="opacity-75">
                  <SchoolIllustration size={44} />
                </div>
              </div>
            </Card>

            <Card hover onClick={() => navigate('/schools')}>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-charcoal/50 font-medium">Schools Requiring Attention</p>
                  <p className={`text-3xl font-serif font-bold ${liveSchoolsRequiringAttention.length > 0 ? 'text-amber-600' : 'text-forest'}`}>
                    {liveSchoolsRequiringAttention.length}
                  </p>
                  <p className="text-[11px] text-amber-700 font-medium">
                    {liveSchoolsRequiringAttention.length} with issues flagged
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                  <AlertTriangle size={24} />
                </div>
              </div>
            </Card>

            <Card hover onClick={() => navigate('/maintenance')}>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-charcoal/50 font-medium">Open Maintenance Requests</p>
                  <p className="text-3xl font-serif font-bold text-charcoal">{liveOpenRequests}</p>
                  <p className="text-[11px] text-charcoal/50">Across all facilities</p>
                </div>
                <div className="opacity-75">
                  <MaintenanceIllustration size={44} />
                </div>
              </div>
            </Card>

            <Card hover onClick={() => navigate('/facilities')}>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-charcoal/50 font-medium">Facility Health Rate</p>
                  <p className="text-3xl font-serif font-bold text-forest">
                    {liveAssessedCount === 0 ? 'Not yet assessed' : `${liveFacilityHealthRate}%`}
                  </p>
                  <p className="text-[11px] text-forest font-medium">
                    {liveAssessedCount === 0 ? '0 of 0 facilities assessed' : 'Assessed facilities operating safely'}
                  </p>
                </div>
                <div className="opacity-75">
                  <WaterIllustration size={44} />
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roleConfig[role].stats.map((s) => (
              <Card key={s.label} hover>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-charcoal/50 font-medium">{s.label}</p>
                    <p className="text-3xl font-serif font-bold text-charcoal">{s.value}</p>
                    <p className="text-[11px] text-forest font-medium">{s.hint}</p>
                  </div>
                  <div className="opacity-75">{s.icon}</div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* ─── Bottom Section: Activity & Facility Breakdown ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Activity Feed */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-charcoal flex items-center gap-2">
              <Activity size={18} className="text-forest" />
              <span>{role === 'org_admin' ? 'Recent Organization Activity' : roleConfig[role].recentItemsTitle}</span>
            </h2>
            <button
              onClick={() => navigate(role === 'org_admin' ? '/schools' : '/facilities')}
              className="text-xs text-forest font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{role === 'org_admin' ? 'View all schools' : 'View directory'}</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <Card className="divide-y divide-charcoal/6 p-0 overflow-hidden bg-white/90">
            {role === 'org_admin' ? (
              activities.length > 0 ? (
                activities.slice(0, 5).map((act) => (
                  <div
                    key={act.id}
                    className="p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 hover:bg-mint/10 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-semibold text-charcoal truncate">
                        {act.schoolName}
                      </p>
                      <p className="text-xs text-charcoal/60 leading-relaxed">
                        {act.description}
                      </p>
                      <span className="text-[10px] text-charcoal/40 sm:hidden block">
                        {act.timestamp}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-charcoal/45 hidden sm:inline">
                        {act.timestamp}
                      </span>
                      {act.status && <StatusBadge status={act.status} size="sm" />}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-charcoal/5 flex items-center justify-center mx-auto text-charcoal/40">
                    <Activity size={20} />
                  </div>
                  <p className="text-sm font-medium text-charcoal/70">No activity recorded yet</p>
                  <p className="text-xs text-charcoal/45 max-w-xs mx-auto">
                    Inspections, work orders, and school registrations will stream live here once initiated.
                  </p>
                </div>
              )
            ) : (
              roleConfig[role].recentItems.length > 0 ? (
                roleConfig[role].recentItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 hover:bg-mint/10 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-semibold text-charcoal truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-charcoal/60 truncate">
                        {item.subtitle}
                      </p>
                      <span className="text-[10px] text-charcoal/40 sm:hidden block">
                        {item.time}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-charcoal/45 hidden sm:inline">
                        {item.time}
                      </span>
                      <StatusBadge status={item.status} size="sm" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-charcoal/5 flex items-center justify-center mx-auto text-charcoal/40">
                    <Activity size={20} />
                  </div>
                  <p className="text-sm font-medium text-charcoal/70">No tasks assigned yet</p>
                  <p className="text-xs text-charcoal/45 max-w-xs mx-auto">
                    Assigned audits and maintenance requests will appear here.
                  </p>
                </div>
              )
            )}
          </Card>
        </div>

        {/* Right Col: Facility Status Overview & Actions */}
        <div className="space-y-4">
          <h2 className="text-lg font-serif font-bold text-charcoal">
            {role === 'org_admin' ? 'School Facility Status' : 'Design & Architecture'}
          </h2>
          
          {role === 'org_admin' ? (
            <>
              {/* Meaningful Facility Status Breakdown */}
              <Card className="p-5 bg-white/90 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-charcoal">Status Distribution</span>
                  <span className="text-xs text-charcoal/50">{facilities.length} Facilities</span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-forest/8 border border-forest/15">
                    <span className="font-semibold text-forest">Fully Functional</span>
                    <span className="font-bold text-forest">{liveFacilityBreakdown.functional}</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 border border-amber-200">
                    <span className="font-semibold text-amber-800">Needs Repair</span>
                    <span className="font-bold text-amber-800">{liveFacilityBreakdown.needs_repair}</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-peach/30 border border-peach/50">
                    <span className="font-semibold text-charcoal">Under Maintenance</span>
                    <span className="font-bold text-charcoal">{liveFacilityBreakdown.under_maintenance}</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-red-50 border border-red-200">
                    <span className="font-semibold text-red-700">Non-functional</span>
                    <span className="font-bold text-red-700">{liveFacilityBreakdown.non_functional}</span>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="w-full mt-2"
                  onClick={() => navigate('/schools')}
                  rightIcon={<ArrowRight size={14} />}
                >
                  Manage Schools Directory
                </Button>
              </Card>

              {/* Quick Add School Prompt */}
              <Card className="p-4 bg-mint/20 border-forest/15 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Building size={16} className="text-forest shrink-0" />
                  <p className="text-xs font-bold text-forest">Expand School Network</p>
                </div>
                <p className="text-[11px] text-charcoal/65 leading-relaxed">
                  Register new school campuses to start scheduling routine inspections and tracking repair turnaround.
                </p>
                <Button
                  size="sm"
                  variant="primary"
                  className="w-full text-xs"
                  leftIcon={<Plus size={14} />}
                  onClick={() => setIsAddModalOpen(true)}
                >
                  Register New School
                </Button>
              </Card>
            </>
          ) : (
            <>
              <Card className="space-y-4 bg-white/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-forest/10 flex items-center justify-center text-forest">
                    <Layers size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-charcoal">Design System Living Guide</h3>
                    <p className="text-xs text-charcoal/50">Phase 1 components & tokens</p>
                  </div>
                </div>
                <p className="text-xs text-charcoal/65 leading-relaxed">
                  Explore the complete palette tokens, button states, original SVG illustrations and typography scales.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  rightIcon={<ExternalLink size={14} />}
                  onClick={() => navigate('/preview')}
                >
                  Open Design System Preview
                </Button>
              </Card>

              <Card className="p-4 bg-mint/20 border-forest/10">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="text-forest mt-0.5 shrink-0" />
                  <div className="text-xs space-y-1">
                    <p className="font-semibold text-forest">Phase 3 Role-Adaptive Engine</p>
                    <p className="text-charcoal/70 text-[11px] leading-relaxed">
                      Navigation items and dashboard views dynamically transform to match the active persona permissions.
                    </p>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>

      </div>

      {/* Add School Modal */}
      <AddSchoolModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleSchoolAdded}
      />

    </div>
  );
}
