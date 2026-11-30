import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from './FacilityContext';
import { FACILITY_CATEGORIES } from './types';
import type { FacilityRecord } from './types';
import type { FacilityType } from '@/types';
import { Button, Card, Input, StatusBadge, Badge } from '@/components/ui';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
} from '@/assets/illustrations';
import { RegisterFacilityModal } from './RegisterFacilityModal';
import { FacilityDetailModal } from './FacilityDetailModal';
import {
  Search,
  Filter,
  Plus,
  MapPin,
  Calendar,
  ArrowRight,
  RotateCcw,
  Building,
  CheckCircle2,
  Clock,
  Droplets,
} from 'lucide-react';

export function FacilitiesPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { schools } = useSchools();
  const { facilities, selectedSchoolId, setSelectedSchoolId } = useFacilities();

  // Selected School resolution
  const currentSchool = useMemo(() => {
    return schools.find((s) => s.id === selectedSchoolId) || schools[0] || null;
  }, [schools, selectedSchoolId]);

  // Facilities belonging to this school
  const schoolFacilities = useMemo(() => {
    if (!currentSchool) return [];
    return facilities.filter((f) => f.schoolId === currentSchool.id);
  }, [facilities, currentSchool]);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedFacilityForDetails, setSelectedFacilityForDetails] = useState<FacilityRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Grouped Category Counts for this school
  const categoryCounts = useMemo(() => {
    const counts: Record<FacilityType, number> = {
      drinking_water: 0,
      handwashing: 0,
      toilet: 0,
      water_tank: 0,
      kitchen_water: 0,
    };
    schoolFacilities.forEach((f) => {
      counts[f.type] = (counts[f.type] || 0) + 1;
    });
    return counts;
  }, [schoolFacilities]);

  // Filtered List
  const filteredFacilities = useMemo(() => {
    return schoolFacilities.filter((f) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        f.location.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'ALL' || f.type === selectedCategory;

      const matchesStatus =
        selectedStatus === 'ALL' || f.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [schoolFacilities, searchQuery, selectedCategory, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'ALL' || selectedStatus !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedStatus('ALL');
  };

  const handleFacilityRegistered = (facilityName: string) => {
    setToastMessage(`Registered "${facilityName}". Marked as Unknown (Uninspected).`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const getCategoryIllustration = (type: FacilityType) => {
    switch (type) {
      case 'drinking_water':
        return <WaterIllustration size={28} />;
      case 'handwashing':
        return <HandwashIllustration size={28} />;
      case 'toilet':
        return <SanitationIllustration size={28} />;
      case 'water_tank':
        return <WaterIllustration size={28} />;
      default:
        return <Droplets size={20} />;
    }
  };

  if (!currentSchool) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-mint/50 flex items-center justify-center mx-auto text-forest">
          <Building size={32} />
        </div>
        <div className="space-y-2">
          <Badge size="sm" color="mint">Setup Required</Badge>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            Register a School First
          </h1>
          <p className="text-charcoal/65 text-sm sm:text-base leading-relaxed">
            WASH facilities are mapped directly to individual school campuses. Please register your first school before configuring drinking water stations, toilets, and storage tanks.
          </p>
        </div>
        <Button
          size="md"
          leftIcon={<Plus size={16} />}
          onClick={() => navigate('/schools')}
        >
          Go to School Directory
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-14">
      
      {/* ─── Page Header with School Context ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-forest uppercase tracking-wider">
              {role === 'school_admin'
                ? 'School Admin Inventory'
                : 'Campus WASH Asset Registry'}
            </span>
            <span className="text-charcoal/30">&bull;</span>
            <Badge size="sm" color="forest">{currentSchool.district} District</Badge>
            <span className="text-xs text-charcoal/50 font-mono">{currentSchool.code}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
            {currentSchool.name}
          </h1>
          <p className="text-sm text-charcoal/60 mt-0.5">
            Registered drinking-water points, handwashing stations, toilets, and water storage assets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* School Selector (for Org Admins or Inspectors) */}
          {role !== 'school_admin' && schools.length > 1 && (
            <div className="flex items-center gap-1.5 bg-white border border-charcoal/15 rounded-lg px-2.5 py-1 text-xs">
              <Building size={14} className="text-forest shrink-0" />
              <select
                value={currentSchool.id}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="bg-transparent font-medium text-charcoal focus:outline-none cursor-pointer"
                aria-label="Select school to view facilities"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.district})
                  </option>
                ))}
              </select>
            </div>
          )}

          <Button
            size="md"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsRegisterModalOpen(true)}
          >
            Register Facility
          </Button>
        </div>
      </div>

      {/* ─── Success Notification Toast ─── */}
      {toastMessage && (
        <div className="p-3.5 bg-mint/35 border border-forest/20 text-forest text-xs font-semibold rounded-xl flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs text-forest/70 hover:text-forest underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ─── Category Overview Cards ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {FACILITY_CATEGORIES.map((cat) => {
          const count = categoryCounts[cat.type] || 0;
          const isSelected = selectedCategory === cat.type;

          return (
            <Card
              key={cat.type}
              hover
              onClick={() => setSelectedCategory(isSelected ? 'ALL' : cat.type)}
              className={`p-3.5 transition-all cursor-pointer border ${
                isSelected
                  ? 'border-forest bg-mint/20 shadow-xs'
                  : 'border-charcoal/8 bg-white/80'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-charcoal/55 font-medium">{cat.shortLabel}</p>
                <span className="text-[10px] text-forest font-semibold">
                  {isSelected ? 'Active' : 'Filter'}
                </span>
              </div>
              <p className="text-2xl font-serif font-bold text-charcoal mt-1">{count}</p>
              <p className="text-[11px] text-charcoal/45 truncate mt-0.5">{cat.label}</p>
            </Card>
          );
        })}
      </div>

      {/* ─── Search and Filters Bar ─── */}
      <Card className="p-4 sm:p-5 bg-white/90 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* Search Box */}
          <div className="sm:col-span-6">
            <Input
              placeholder="Search by facility name, code, or block (e.g. RO, FAC-DW, Block A)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={16} />}
            />
          </div>

          {/* Category Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              aria-label="Filter by facility category"
            >
              <option value="ALL">All Categories ({schoolFacilities.length})</option>
              {FACILITY_CATEGORIES.map((cat) => (
                <option key={cat.type} value={cat.type}>
                  {cat.label} ({categoryCounts[cat.type] || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              aria-label="Filter by operational status"
            >
              <option value="ALL">All Operational Statuses</option>
              <option value="functional">Functional</option>
              <option value="needs_repair">Needs Repair</option>
              <option value="under_maintenance">Under Maintenance</option>
              <option value="non_functional">Non-functional</option>
              <option value="unknown">Unknown (Uninspected)</option>
            </select>
          </div>

        </div>

        {/* Active Filter Tags */}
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
              {selectedCategory !== 'ALL' && (
                <span className="px-2 py-0.5 bg-mint/40 text-forest font-medium rounded-full">
                  Category:{' '}
                  {FACILITY_CATEGORIES.find((c) => c.type === selectedCategory)?.shortLabel ||
                    selectedCategory}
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

      {/* ─── Facility Listing Grid ─── */}
      {filteredFacilities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFacilities.map((facility) => {
            const cat = FACILITY_CATEGORIES.find((c) => c.type === facility.type);

            return (
              <Card
                key={facility.id}
                hover
                className="flex flex-col justify-between p-5 border-charcoal/8 bg-white/85"
                onClick={() => setSelectedFacilityForDetails(facility)}
              >
                <div className="space-y-3">
                  
                  {/* Top Bar: Code and Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/7 text-charcoal">
                      {facility.code}
                    </span>
                    <StatusBadge status={facility.status} size="sm" />
                  </div>

                  {/* Title & Category Badge */}
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-7 h-7 rounded-lg bg-mint/40 flex items-center justify-center shrink-0">
                        {getCategoryIllustration(facility.type)}
                      </div>
                      <Badge size="sm" color="mint">
                        {cat?.shortLabel || 'Facility'}
                      </Badge>
                    </div>

                    <h2 className="text-base font-serif font-bold text-charcoal leading-snug">
                      {facility.name}
                    </h2>

                    <p className="text-xs text-charcoal/55 flex items-center gap-1 mt-1.5">
                      <MapPin size={13} className="text-forest shrink-0" />
                      <span className="truncate">{facility.location}</span>
                    </p>
                  </div>

                  {/* Optional short description */}
                  {facility.description && (
                    <p className="text-[11px] text-charcoal/60 line-clamp-2 bg-ivory/60 p-2 rounded-lg border border-charcoal/5">
                      {facility.description}
                    </p>
                  )}

                </div>

                {/* Card Footer */}
                <div className="pt-3.5 mt-3 border-t border-charcoal/8 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-charcoal/45">
                    {facility.status === 'unknown' ? (
                      <span className="text-[11px] font-medium text-charcoal/60 flex items-center gap-1">
                        <Clock size={12} className="text-charcoal/50" />
                        <span>Uninspected</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-charcoal/50 flex items-center gap-1">
                        <Calendar size={12} />
                        <span>Audited: {facility.lastInspectionDate}</span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFacilityForDetails(facility);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-forest hover:text-forest-dark transition-colors cursor-pointer text-xs"
                  >
                    <span>Details</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : hasActiveFilters ? (
        /* ─── No Results Filter State ─── */
        <Card className="py-14 px-6 text-center space-y-4 max-w-lg mx-auto bg-white/70">
          <div className="w-12 h-12 rounded-full bg-ivory border border-charcoal/10 flex items-center justify-center mx-auto text-charcoal/40">
            <Search size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-lg text-charcoal">
              No matching facilities found
            </h3>
            <p className="text-xs text-charcoal/55 leading-relaxed">
              No facilities at {currentSchool.name} match your current filter parameters. Try clearing filters or searching for another term.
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
        /* ─── Zero Facilities State ─── */
        <Card className="py-16 px-6 text-center space-y-5 max-w-md mx-auto bg-white/70">
          <div className="w-16 h-16 rounded-2xl bg-mint/50 flex items-center justify-center mx-auto text-forest">
            <WaterIllustration size={42} />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-serif font-bold text-xl text-charcoal">
              No facilities registered yet
            </h3>
            <p className="text-xs text-charcoal/60 leading-relaxed">
              Register this school's drinking water points, washbasins, toilets, or storage tanks to begin monitoring facility uptime.
            </p>
          </div>
          <Button
            size="md"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsRegisterModalOpen(true)}
          >
            Register First Facility
          </Button>
        </Card>
      )}

      {/* ─── Modals ─── */}
      <RegisterFacilityModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        schoolId={currentSchool.id}
        schoolName={currentSchool.name}
        onSuccess={handleFacilityRegistered}
      />

      <FacilityDetailModal
        facility={selectedFacilityForDetails}
        schoolName={currentSchool.name}
        onClose={() => setSelectedFacilityForDetails(null)}
      />

    </div>
  );
}
