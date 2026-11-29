import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/features/auth';
import { useSchools } from './SchoolContext';
import type { SchoolRecord } from './types';
import { Button, Card, Input, StatusBadge, Badge } from '@/components/ui';
import { SchoolIllustration } from '@/assets/illustrations';
import { AddSchoolModal } from './AddSchoolModal';
import { SchoolDetailModal } from './SchoolDetailModal';
import {
  Search,
  Filter,
  Plus,
  MapPin,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

export function SchoolsPage() {
  const { role, switchRole } = useAuth();
  const navigate = useNavigate();
  const { schools, districts, totalSchools, schoolsRequiringAttention } = useSchools();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedSchoolForDetails, setSelectedSchoolForDetails] = useState<SchoolRecord | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Role Protection Guard
  if (role !== 'org_admin') {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-butter/40 text-charcoal flex items-center justify-center mx-auto">
          <ShieldAlert size={32} />
        </div>
        <div className="space-y-2">
          <Badge size="sm" color="butter">Access Restricted</Badge>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            Organization Workspace
          </h1>
          <p className="text-charcoal/65 text-sm sm:text-base leading-relaxed">
            The School Directory and multi-school management views are reserved for{' '}
            <strong className="text-charcoal">Organization Administrators</strong>.
            Your current simulated role is <span className="capitalize font-semibold text-forest">{role.replace('_', ' ')}</span>.
          </p>
        </div>

        <Card className="p-5 bg-white/80 space-y-3">
          <p className="text-xs text-charcoal/60">
            For evaluation purposes, switch to the Organization Admin persona with one click:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              size="sm"
              leftIcon={<Sparkles size={14} />}
              onClick={() => switchRole('org_admin')}
            >
              Switch to Org Admin
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/dashboard')}
            >
              Back to My Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Filter & Search Logic
  const filteredSchools = useMemo(() => {
    return schools.filter((school) => {
      // Search by name or code
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        school.name.toLowerCase().includes(q) ||
        school.code.toLowerCase().includes(q) ||
        school.district.toLowerCase().includes(q);

      // Filter by district
      const matchesDistrict =
        selectedDistrict === 'ALL' || school.district === selectedDistrict;

      // Filter by status
      const matchesStatus =
        selectedStatus === 'ALL' || school.status === selectedStatus;

      return matchesSearch && matchesDistrict && matchesStatus;
    });
  }, [schools, searchQuery, selectedDistrict, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedDistrict !== 'ALL' || selectedStatus !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDistrict('ALL');
    setSelectedStatus('ALL');
  };

  const handleSchoolAdded = (schoolName: string) => {
    setSuccessToast(`Successfully registered "${schoolName}". Added to directory.`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-14">
      
      {/* ─── Page Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-forest uppercase tracking-wider">
              Organization Admin Workspace
            </span>
            <span className="text-charcoal/30">&bull;</span>
            <span className="text-xs text-charcoal/50">MOCK DEMO DATA</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            Schools Directory
          </h1>
          <p className="text-sm text-charcoal/60 mt-0.5">
            Overview and facility reliability status for all registered schools under your organisation.
          </p>
        </div>

        <Button
          size="md"
          leftIcon={<Plus size={16} />}
          onClick={() => setIsAddModalOpen(true)}
          className="shrink-0"
        >
          Add School
        </Button>
      </div>

      {/* ─── Success Notification Toast ─── */}
      {successToast && (
        <div className="p-3.5 bg-mint/35 border border-forest/20 text-forest text-xs font-semibold rounded-xl flex items-center justify-between shadow-2xs">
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

      {/* ─── Quick Stats Overview Strip ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3.5 bg-white/80 border-charcoal/8">
          <p className="text-xs text-charcoal/50 font-medium">Total Registered</p>
          <p className="text-2xl font-serif font-bold text-charcoal mt-0.5">{totalSchools}</p>
          <p className="text-[11px] text-charcoal/45">Schools in network</p>
        </Card>

        <Card className="p-3.5 bg-white/80 border-charcoal/8">
          <p className="text-xs text-charcoal/50 font-medium">Needs Attention</p>
          <p className={`text-2xl font-serif font-bold mt-0.5 ${schoolsRequiringAttention.length > 0 ? 'text-amber-600' : 'text-forest'}`}>
            {schoolsRequiringAttention.length}
          </p>
          <p className="text-[11px] text-charcoal/45">Repair or audit issue</p>
        </Card>

        <Card className="p-3.5 bg-white/80 border-charcoal/8">
          <p className="text-xs text-charcoal/50 font-medium">Districts Covered</p>
          <p className="text-2xl font-serif font-bold text-charcoal mt-0.5">{districts.length}</p>
          <p className="text-[11px] text-charcoal/45">{districts.join(', ')}</p>
        </Card>

        <Card className="p-3.5 bg-white/80 border-charcoal/8">
          <p className="text-xs text-charcoal/50 font-medium">Filtered Results</p>
          <p className="text-2xl font-serif font-bold text-forest mt-0.5">{filteredSchools.length}</p>
          <p className="text-[11px] text-charcoal/45">
            {hasActiveFilters ? 'Filters applied' : 'Showing all'}
          </p>
        </Card>
      </div>

      {/* ─── Search and Filters Bar ─── */}
      <Card className="p-4 sm:p-5 bg-white/90 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* Search Box */}
          <div className="sm:col-span-6">
            <Input
              placeholder="Search by school name or code (e.g. Mandi, SCH-MND)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={16} />}
            />
          </div>

          {/* District Dropdown */}
          <div className="sm:col-span-3">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              aria-label="Filter by district"
            >
              <option value="ALL">All Districts ({districts.length})</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d} District
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="sm:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              aria-label="Filter by facility status"
            >
              <option value="ALL">All Facility Statuses</option>
              <option value="functional">Functional</option>
              <option value="needs_repair">Needs Repair</option>
              <option value="under_maintenance">Under Maintenance</option>
              <option value="non_functional">Non-functional</option>
            </select>
          </div>

        </div>

        {/* Active filter tags & reset */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-charcoal/8 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-charcoal/60">
              <Filter size={13} className="text-forest" />
              <span>Active filters:</span>
              {searchQuery && (
                <span className="px-2 py-0.5 bg-mint/40 text-forest font-medium rounded-full">
                  Query: "{searchQuery}"
                </span>
              )}
              {selectedDistrict !== 'ALL' && (
                <span className="px-2 py-0.5 bg-mint/40 text-forest font-medium rounded-full">
                  District: {selectedDistrict}
                </span>
              )}
              {selectedStatus !== 'ALL' && (
                <span className="px-2 py-0.5 bg-mint/40 text-forest font-medium rounded-full">
                  Status: {selectedStatus.replace('_', ' ')}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-forest hover:underline font-medium cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Reset all filters</span>
            </button>
          </div>
        )}
      </Card>

      {/* ─── School Directory Listing ─── */}
      {filteredSchools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSchools.map((school) => {
            const functionalPercent = Math.round(
              (school.functionalFacilityCount / school.facilityCount) * 100
            );

            return (
              <Card
                key={school.id}
                hover
                className="flex flex-col justify-between p-5 border-charcoal/8 bg-white/85"
                onClick={() => setSelectedSchoolForDetails(school)}
              >
                <div className="space-y-3">
                  {/* Top Bar: Code & Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/7 text-charcoal">
                      {school.code}
                    </span>
                    <StatusBadge status={school.status} size="sm" />
                  </div>

                  {/* School Title & District */}
                  <div>
                    <h2 className="text-base sm:text-lg font-serif font-bold text-charcoal leading-snug">
                      {school.name}
                    </h2>
                    <p className="text-xs text-charcoal/55 flex items-center gap-1 mt-1">
                      <MapPin size={13} className="text-forest shrink-0" />
                      <span>{school.district} District</span>
                      <span className="text-charcoal/30">&bull;</span>
                      <span className="truncate">{school.address}</span>
                    </p>
                  </div>

                  {/* Facility Status Mini Bar */}
                  <div className="p-2.5 bg-ivory/80 rounded-xl border border-charcoal/6 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Layers size={14} className="text-forest" />
                      <span className="text-charcoal/70">
                        Facilities: <strong>{school.facilityCount}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-charcoal/50">
                        ({school.functionalFacilityCount} functional)
                      </span>
                      <span
                        className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                          functionalPercent >= 90
                            ? 'bg-mint text-forest'
                            : functionalPercent >= 70
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {functionalPercent}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-4 mt-3 border-t border-charcoal/8 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-charcoal/45">
                    <Calendar size={13} />
                    <span>Last audited: {school.lastInspectionDate}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSchoolForDetails(school);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-forest hover:text-forest-dark transition-colors cursor-pointer"
                  >
                    <span>View Details</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : hasActiveFilters ? (
        /* ─── No Search Results State ─── */
        <Card className="py-14 px-6 text-center space-y-4 max-w-lg mx-auto bg-white/70">
          <div className="w-12 h-12 rounded-full bg-ivory border border-charcoal/10 flex items-center justify-center mx-auto text-charcoal/40">
            <Search size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-lg text-charcoal">
              No matching schools found
            </h3>
            <p className="text-xs text-charcoal/55 leading-relaxed">
              We couldn't find any schools matching your current filters. Try searching for a different keyword or resetting filters.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<RotateCcw size={14} />}
            onClick={resetFilters}
          >
            Clear Search & Filters
          </Button>
        </Card>
      ) : (
        /* ─── Zero Schools Empty State ─── */
        <Card className="py-16 px-6 text-center space-y-5 max-w-md mx-auto bg-white/70">
          <div className="w-16 h-16 rounded-2xl bg-mint/50 flex items-center justify-center mx-auto text-forest">
            <SchoolIllustration size={42} />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-serif font-bold text-xl text-charcoal">
              No schools registered yet
            </h3>
            <p className="text-xs text-charcoal/60 leading-relaxed">
              Start building your district water and sanitation network by registering your first school campus.
            </p>
          </div>
          <Button
            size="md"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Register First School
          </Button>
        </Card>
      )}

      {/* ─── Modals ─── */}
      <AddSchoolModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleSchoolAdded}
      />

      <SchoolDetailModal
        school={selectedSchoolForDetails}
        onClose={() => setSelectedSchoolForDetails(null)}
      />

    </div>
  );
}
