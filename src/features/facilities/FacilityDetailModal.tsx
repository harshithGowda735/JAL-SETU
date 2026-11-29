import type { FacilityRecord } from './types';
import { FACILITY_CATEGORIES } from './types';
import { useInspections } from '@/features/inspections';
import { useMaintenance } from '@/features/maintenance';
import { Button, Card, StatusBadge, Badge } from '@/components/ui';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
  SchoolIllustration,
} from '@/assets/illustrations';
import {
  X,
  MapPin,
  Calendar,
  Wrench,
  ClipboardCheck,
  AlertCircle,
  Clock,
  Building,
  Info,
  AlertTriangle,
  History,
  CheckCircle2,
} from 'lucide-react';

interface FacilityDetailModalProps {
  facility: FacilityRecord | null;
  schoolName: string;
  onClose: () => void;
}

export function FacilityDetailModal({
  facility,
  schoolName,
  onClose,
}: FacilityDetailModalProps) {
  const { getInspectionsByFacility } = useInspections();
  const { requests, getRepeatFailuresByFacility, recalculateFacilityStatus } = useMaintenance();

  if (!facility) return null;

  const facilityInspections = getInspectionsByFacility(facility.id);
  const category = FACILITY_CATEGORIES.find((c) => c.type === facility.type);
  const facilityRequests = requests.filter((r) => r.facilityId === facility.id);
  const repeatPatterns = getRepeatFailuresByFacility(facility.id);
  const recoveryAssessment = recalculateFacilityStatus(facility.id);

  const getIllustration = () => {
    switch (facility.type) {
      case 'drinking_water':
        return <WaterIllustration size={36} />;
      case 'handwashing':
        return <HandwashIllustration size={36} />;
      case 'toilet':
        return <SanitationIllustration size={36} />;
      case 'water_tank':
        return <WaterIllustration size={36} />;
      default:
        return <SchoolIllustration size={36} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="facility-detail-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-mint/50 flex items-center justify-center text-forest shrink-0">
              {getIllustration()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/10 text-charcoal">
                  {facility.code}
                </span>
                <StatusBadge status={facility.status} size="sm" />
                <Badge size="sm" color="forest">
                  {category?.shortLabel || 'WASH Asset'}
                </Badge>
              </div>
              <h2 id="facility-detail-title" className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                {facility.name}
              </h2>
              <p className="text-xs text-charcoal/55 flex items-center gap-1.5 mt-0.5">
                <Building size={12} className="text-forest" />
                <span>{schoolName}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-charcoal/50 hover:text-charcoal hover:bg-charcoal/5 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Status Context Banner */}
          {facility.status === 'unknown' ? (
            <div className="p-3.5 bg-ivory border border-charcoal/10 rounded-xl text-xs text-charcoal/70 flex items-start gap-2.5">
              <Clock size={16} className="text-charcoal/60 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-charcoal">Uninspected Asset Status</p>
                <p className="text-[11px] text-charcoal/60 mt-0.5 leading-relaxed">
                  This facility was recently registered and has not yet undergone a scheduled on-site inspection. JALSETU policy mandates that facility potability and operational fitness are not certified until a field audit is recorded.
                </p>
              </div>
            </div>
          ) : facility.status === 'needs_repair' ? (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2.5">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Maintenance Attention Required</p>
                <p className="text-[11px] mt-0.5 leading-relaxed">
                  Deficiencies flagged during field audits. Facility recovery requires verified repair sign-off across all active findings.
                </p>
              </div>
            </div>
          ) : facility.status === 'non_functional' ? (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2.5">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Critical Operational Outage</p>
                <p className="text-[11px] mt-0.5 leading-relaxed">
                  Essential functionality failure (e.g., water disruption or non-functional fixture). Blocked from functional recovery until critical defects are repaired and verified.
                </p>
              </div>
            </div>
          ) : null}

          {/* Repeat Failure Pattern Alert Banner if detected */}
          {repeatPatterns.length > 0 && (
            <div className="p-3.5 bg-amber-50/80 border border-amber-300 rounded-xl text-xs text-amber-950 space-y-1">
              <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] text-amber-900">
                <History size={13} />
                <span>Repeat Defect Pattern Flagged ({repeatPatterns.length})</span>
              </div>
              <p className="text-[11px] text-charcoal/80">
                {repeatPatterns[0].questionText} has failed <strong>{repeatPatterns[0].occurrenceCount} times</strong> across historical audits ({repeatPatterns[0].datesReported.join(', ')}). Root-cause inspection recommended.
              </p>
            </div>
          )}

          {/* Centralized Facility Recovery Assessment */}
          {recoveryAssessment && (
            <div className="p-3.5 bg-mint/15 border border-forest/20 rounded-xl text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-forest uppercase tracking-wider text-[10px] flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  <span>Centralized Recovery Calculation</span>
                </span>
                <span className="font-semibold capitalize text-charcoal">
                  Status: {recoveryAssessment.calculatedStatus.replace('_', ' ')}
                </span>
              </div>
              <p className="text-[11px] text-charcoal/70">
                {recoveryAssessment.reason}
              </p>
            </div>
          )}

          {/* Core Information Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <Card className="p-3.5 bg-ivory/50 border-charcoal/6 space-y-1.5">
              <div className="flex items-center gap-1.5 text-charcoal/50 font-medium">
                <MapPin size={13} className="text-forest" />
                <span>Physical Location</span>
              </div>
              <p className="font-semibold text-charcoal text-sm">{facility.location}</p>
            </Card>

            <Card className="p-3.5 bg-ivory/50 border-charcoal/6 space-y-1.5">
              <div className="flex items-center gap-1.5 text-charcoal/50 font-medium">
                <Calendar size={13} className="text-forest" />
                <span>Audit Status</span>
              </div>
              <p className="font-semibold text-charcoal text-sm">
                {facility.lastInspectionDate
                  ? `Audited ${facility.lastInspectionDate}`
                  : 'Pending First Audit'}
              </p>
            </Card>
          </div>

          {/* Description */}
          {facility.description && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider">
                Asset Description & Specifications
              </h3>
              <p className="text-xs text-charcoal/70 bg-charcoal/3 p-3 rounded-xl border border-charcoal/6 leading-relaxed">
                {facility.description}
              </p>
            </div>
          )}

          {/* Inspection History */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                <ClipboardCheck size={14} className="text-forest" />
                <span>Inspection Audit History ({facilityInspections.length})</span>
              </h3>
              <span className="text-[10px] bg-mint/50 text-forest px-2 py-0.5 rounded font-medium">
                Verified Records
              </span>
            </div>

            {facilityInspections.length > 0 ? (
              <div className="space-y-2">
                {facilityInspections.map((insp) => (
                  <div
                    key={insp.id}
                    className="p-3 rounded-xl border border-charcoal/8 bg-ivory/40 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={insp.outcomeStatus} size="sm" />
                        <span className="font-semibold text-charcoal">{insp.inspectionDate}</span>
                        <span className="text-charcoal/40 text-[11px]">at {insp.inspectionTime}</span>
                      </div>
                      <p className="text-[11px] text-charcoal/60 truncate">
                        Auditor: {insp.inspectorName} ({insp.inspectorRole.replace('_', ' ')})
                      </p>
                      {insp.observations && (
                        <p className="text-[11px] text-charcoal/70 italic line-clamp-1">
                          "{insp.observations}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Card className="p-4 bg-white border-charcoal/8 text-center space-y-1">
                <p className="text-xs text-charcoal/60">
                  No inspection audits recorded yet. Scheduled for the upcoming field inspection cycle.
                </p>
              </Card>
            )}
          </div>

          {/* Linked Maintenance Work Orders */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                <Wrench size={14} className="text-forest" />
                <span>Maintenance Work Orders ({facilityRequests.length})</span>
              </h3>
              <span className="text-[10px] bg-charcoal/6 text-charcoal/60 px-2 py-0.5 rounded font-mono">
                Dispatched Records
              </span>
            </div>

            {facilityRequests.length > 0 ? (
              <div className="space-y-2">
                {facilityRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-xl border border-charcoal/8 bg-ivory/40 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[11px] text-charcoal">
                          #{req.id}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-charcoal/10 text-charcoal">
                          {req.status.replace('_', ' ')}
                        </span>
                        <span className="font-semibold text-charcoal truncate">{req.title}</span>
                      </div>
                      <p className="text-[11px] text-charcoal/60 truncate">
                        Tech: {req.assignedStaffName || 'Unassigned'} &bull; Due: {req.dueDate || 'Standard'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Card className="p-4 bg-white border-charcoal/8 text-center space-y-1">
                <p className="text-xs text-charcoal/60">
                  No active or past repair work orders for this facility.
                </p>
              </Card>
            )}
          </div>

          {/* Water Safety Standard Note */}
          <div className="p-3 bg-mint/20 border border-forest/15 rounded-xl text-[11px] text-charcoal/65 flex items-start gap-2">
            <Info size={14} className="text-forest shrink-0 mt-0.5" />
            <span>
              <strong>WASH Reliability Standard:</strong> JALSETU records physical facility operational readiness. Certified microbiological water safety testing requires periodic laboratory water testing audits.
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-ivory/60 border-t border-charcoal/8 flex items-center justify-between">
          <span className="text-[11px] text-charcoal/45">
            Registered {new Date(facility.createdAt).toLocaleDateString()}
          </span>
          <Button size="md" variant="primary" onClick={onClose}>
            Close Overview
          </Button>
        </div>

      </div>
    </div>
  );
}
