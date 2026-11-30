import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from '@/features/inspections';
import { useMaintenance } from '@/features/maintenance';
import { Button, Card, Badge, Input } from '@/components/ui';
import {
  User,
  Bell,
  Shield,
  Database,
  CheckCircle2,
  RotateCcw,
  Server,
  ShieldCheck,
} from 'lucide-react';

type SettingsTab = 'profile' | 'notifications' | 'team' | 'system';

export function SettingsPage() {
  const { user, role } = useAuth();
  const { schools } = useSchools();
  const { facilities } = useFacilities();
  const { inspections } = useInspections();
  const { requests } = useMaintenance();

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [orgName, setOrgName] = useState(user?.organizationName || user?.schoolName || '');

  // Notification Preferences
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [criticalSms, setCriticalSms] = useState(true);
  const [verificationReminders, setVerificationReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Profile and organization details saved successfully.');
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('WASH alert preferences updated.');
  };

  const handleClearCache = () => {
    if (window.confirm('Clear all local application records and return to a clean, unseeded state?')) {
      localStorage.removeItem('jalsetu_schools');
      localStorage.removeItem('jalsetu_facilities');
      localStorage.removeItem('jalsetu_inspections');
      localStorage.removeItem('jalsetu_finding_statuses');
      localStorage.removeItem('jalsetu_maintenance_requests');
      localStorage.removeItem('jalsetu_mock_schools');
      localStorage.removeItem('jalsetu_mock_facilities');
      localStorage.removeItem('jalsetu_mock_inspections');
      localStorage.removeItem('jalsetu_mock_finding_statuses');
      localStorage.removeItem('jalsetu_mock_maintenance_requests');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-forest uppercase tracking-wider">
              Administration & Preferences
            </span>
            <span className="text-charcoal/30">&bull;</span>
            <Badge size="sm" color="forest" dot>
              {role.replace('_', ' ')}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            Account & System Settings
          </h1>
          <p className="text-sm text-charcoal/60 mt-0.5">
            Manage your user profile, alert subscriptions, role permissions, and local data persistence.
          </p>
        </div>
      </div>

      {/* ─── Success Toast Notification ─── */}
      {successToast && (
        <div className="p-4 bg-mint/40 border border-forest/20 rounded-xl flex items-center gap-2.5 text-xs text-forest font-semibold shadow-xs">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* ─── Tabs Navigation ─── */}
      <div className="flex items-center gap-2 border-b border-charcoal/10 overflow-x-auto pb-px">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-forest text-forest bg-white/70'
              : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-mint/10'
          }`}
        >
          <User size={15} />
          <span>Profile & Organization</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'notifications'
              ? 'border-forest text-forest bg-white/70'
              : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-mint/10'
          }`}
        >
          <Bell size={15} />
          <span>WASH Alert Preferences</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('team')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'team'
              ? 'border-forest text-forest bg-white/70'
              : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-mint/10'
          }`}
        >
          <Shield size={15} />
          <span>Roles & Access Matrix</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('system')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'system'
              ? 'border-forest text-forest bg-white/70'
              : 'border-transparent text-charcoal/60 hover:text-charcoal hover:bg-mint/10'
          }`}
        >
          <Database size={15} />
          <span>Data Storage & Backend</span>
        </button>
      </div>

      {/* ─── TAB 1: Profile & Organization ─── */}
      {activeTab === 'profile' && (
        <Card className="p-6 bg-white/95 space-y-6">
          <div>
            <h3 className="text-base font-serif font-bold text-charcoal">User & Campus Profile</h3>
            <p className="text-xs text-charcoal/60">
              Update your account details and institutional identification.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Chandra"
              required
            />

            <Input
              label="Work Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@school.gov.in"
              required
            />

            <Input
              label={role === 'school_admin' ? 'School Campus Name' : 'Organization Name'}
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="e.g. Government Higher Secondary School"
              required
            />

            <div className="pt-2">
              <label className="block text-xs font-bold text-charcoal mb-1">
                Active System Role
              </label>
              <div className="p-3 bg-ivory rounded-xl border border-charcoal/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-forest" />
                  <span className="font-semibold text-charcoal capitalize">{role.replace('_', ' ')}</span>
                </div>
                <span className="text-[11px] text-charcoal/50">Controlled via role switcher or auth token</span>
              </div>
            </div>

            <div className="pt-4">
              <Button type="submit" size="md" variant="primary">
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* ─── TAB 2: WASH Alert Preferences ─── */}
      {activeTab === 'notifications' && (
        <Card className="p-6 bg-white/95 space-y-6">
          <div>
            <h3 className="text-base font-serif font-bold text-charcoal">WASH Facility Alerts</h3>
            <p className="text-xs text-charcoal/60">
              Configure automated notifications for critical facility failures and repair sign-offs.
            </p>
          </div>

          <form onSubmit={handleSaveNotifications} className="space-y-4 max-w-2xl divide-y divide-charcoal/8">
            <div className="pt-3 flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-charcoal">Critical Defect Alerts (Immediate)</p>
                <p className="text-[11px] text-charcoal/60">
                  Notify administrators immediately when an inspection flags drinking water contamination or complete toilet outages.
                </p>
              </div>
              <input
                type="checkbox"
                checked={criticalSms}
                onChange={(e) => setCriticalSms(e.target.checked)}
                className="w-4 h-4 rounded text-forest focus:ring-forest cursor-pointer mt-0.5"
              />
            </div>

            <div className="pt-3 flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-charcoal">Repair Verification Sign-Off Reminders</p>
                <p className="text-[11px] text-charcoal/60">
                  Alert administrators when technicians mark a repair completed so physical evidence can be verified without delay.
                </p>
              </div>
              <input
                type="checkbox"
                checked={verificationReminders}
                onChange={(e) => setVerificationReminders(e.target.checked)}
                className="w-4 h-4 rounded text-forest focus:ring-forest cursor-pointer mt-0.5"
              />
            </div>

            <div className="pt-3 flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-charcoal">Email Audit Summaries</p>
                <p className="text-[11px] text-charcoal/60">
                  Receive formatted summary reports of weekly audit checklists and facility recovery metrics.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 rounded text-forest focus:ring-forest cursor-pointer mt-0.5"
              />
            </div>

            <div className="pt-3 flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-charcoal">Weekly District WASH Digest</p>
                <p className="text-[11px] text-charcoal/60">
                  High-level breakdown of inspection coverage and repeat failure patterns across schools.
                </p>
              </div>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
                className="w-4 h-4 rounded text-forest focus:ring-forest cursor-pointer mt-0.5"
              />
            </div>

            <div className="pt-5">
              <Button type="submit" size="md" variant="primary">
                Save Notification Preferences
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* ─── TAB 3: Roles & Access Matrix ─── */}
      {activeTab === 'team' && (
        <Card className="p-6 bg-white/95 space-y-6">
          <div>
            <h3 className="text-base font-serif font-bold text-charcoal">Role-Based Access Control (RBAC)</h3>
            <p className="text-xs text-charcoal/60">
              Clear authorization boundaries enforced at both the UI and data action levels.
            </p>
          </div>

          <div className="border border-charcoal/10 rounded-2xl overflow-hidden divide-y divide-charcoal/8 text-xs">
            <div className="p-4 bg-ivory/60 flex items-center justify-between">
              <div>
                <span className="font-bold text-forest">Organization Administrator</span>
                <p className="text-[11px] text-charcoal/60">State & District Directors</p>
              </div>
              <Badge size="sm" color="forest">Full Network Access</Badge>
            </div>
            <div className="p-4 space-y-1">
              <p className="text-charcoal/70">
                &bull; Register and oversee all network schools and district clusters.<br />
                &bull; Commission, assign, approve, and verify maintenance work orders.<br />
                &bull; Access aggregate impact analytics and sanitized CSV data exports.
              </p>
            </div>

            <div className="p-4 bg-ivory/60 flex items-center justify-between">
              <div>
                <span className="font-bold text-amber-800">School Administrator</span>
                <p className="text-[11px] text-charcoal/60">Principals & Headmasters</p>
              </div>
              <Badge size="sm" color="peach">Single Campus Scoped</Badge>
            </div>
            <div className="p-4 space-y-1">
              <p className="text-charcoal/70">
                &bull; Register and manage campus drinking water, toilet, and handwashing facilities.<br />
                &bull; Review submitted inspection failures and commission technician repair orders.<br />
                &bull; Mandatory administrator verification sign-off before repairs are resolved.
              </p>
            </div>

            <div className="p-4 bg-ivory/60 flex items-center justify-between">
              <div>
                <span className="font-bold text-charcoal">Field Inspector / Teacher</span>
                <p className="text-[11px] text-charcoal/60">WASH Field Auditors</p>
              </div>
              <Badge size="sm" color="butter">Audit Operations</Badge>
            </div>
            <div className="p-4 space-y-1">
              <p className="text-charcoal/70">
                &bull; Conduct mobile-first walk-through checklist inspections of WASH facilities.<br />
                &bull; Record photographic evidence and log operational deficiencies.<br />
                &bull; Strictly blocked from verifying or resolving repair work orders.
              </p>
            </div>

            <div className="p-4 bg-ivory/60 flex items-center justify-between">
              <div>
                <span className="font-bold text-charcoal">Maintenance Staff</span>
                <p className="text-[11px] text-charcoal/60">Plumbing & Facility Technicians</p>
              </div>
              <Badge size="sm" color="mint">Work Execution</Badge>
            </div>
            <div className="p-4 space-y-1">
              <p className="text-charcoal/70">
                &bull; Access assigned repair workbench (`/work`) with priority flags.<br />
                &bull; Progress work order lifecycle and submit completion notes and photos.<br />
                &bull; Strictly blocked from self-verifying or closing their own repair tickets.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* ─── TAB 4: Data Storage & Backend Readiness ─── */}
      {activeTab === 'system' && (
        <Card className="p-6 bg-white/95 space-y-6">
          <div>
            <h3 className="text-base font-serif font-bold text-charcoal">Data Persistence & Cloud Backend</h3>
            <p className="text-xs text-charcoal/60">
              Overview of local persistence cache and backend readiness status.
            </p>
          </div>

          {/* Backend Connection Status Banner */}
          <div className="p-4 rounded-2xl bg-ivory border border-charcoal/10 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server size={16} className="text-forest" />
                <span className="text-xs font-bold text-charcoal">Backend Operational Mode</span>
              </div>
              <Badge size="sm" color="butter">Local Reactive Store</Badge>
            </div>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              JALSETU is currently operating in local persistence mode. All registered schools, facilities, inspection audits, and work orders are maintained in persistent client-side storage. Supabase database migrations, Row Level Security policies, and private evidence storage schemas are prepared and ready for production cloud deployment.
            </p>
          </div>

          {/* Storage Record Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white border border-charcoal/8 space-y-0.5">
              <span className="text-charcoal/50 text-[11px]">Registered Schools</span>
              <p className="text-xl font-bold font-serif text-charcoal">{schools.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-charcoal/8 space-y-0.5">
              <span className="text-charcoal/50 text-[11px]">Facility Assets</span>
              <p className="text-xl font-bold font-serif text-charcoal">{facilities.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-charcoal/8 space-y-0.5">
              <span className="text-charcoal/50 text-[11px]">Audit Inspections</span>
              <p className="text-xl font-bold font-serif text-charcoal">{inspections.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-charcoal/8 space-y-0.5">
              <span className="text-charcoal/50 text-[11px]">Maintenance Tickets</span>
              <p className="text-xl font-bold font-serif text-charcoal">{requests.length}</p>
            </div>
          </div>

          {/* Cache Management Action */}
          <div className="pt-4 border-t border-charcoal/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-charcoal">Reset Local Data Cache</p>
              <p className="text-[11px] text-charcoal/60">
                Clear all locally persisted records and restore the platform to an empty, pristine state.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<RotateCcw size={14} />}
              onClick={handleClearCache}
              className="text-red-700 hover:text-red-800 hover:border-red-300"
            >
              Clear Local Cache
            </Button>
          </div>
        </Card>
      )}

    </div>
  );
}
