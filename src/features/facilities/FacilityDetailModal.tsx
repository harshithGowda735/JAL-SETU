import type { FacilityRecord } from './types';
import { FACILITY_CATEGORIES } from './types';
import { useInspections } from '@/features/inspections';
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
  if (!facility) return null;

  const facilityInspections = getInspectionsByFacility(facility.id);
  const category = FACILITY_CATEGORIES.find((c) => c.type === facility.type);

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
                  A recent inspection or staff observation flagged an issue at this station. A maintenance work ticket is linked to this asset.
                </p>
              </div>
            </div>
          ) : null}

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

          {/* Maintenance History Placeholder */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                <Wrench size={14} className="text-forest" />
                <span>Maintenance & Work Orders</span>
              </h3>
              <span className="text-[10px] bg-charcoal/6 text-charcoal/50 px-2 py-0.5 rounded font-mono">
                Phase 6 Preview
              </span>
            </div>

            <Card className="p-4 bg-white border-charcoal/8 text-center space-y-1">
              <p className="text-xs text-charcoal/60">
                {facility.status === 'needs_repair' || facility.status === 'under_maintenance' ? (
                  <>
                    <strong className="text-amber-700">Active Work Order Logged</strong> &bull; Assigned to district quick-response plumbing team. Ticket dispatch and repair resolution workflows will be implemented in Phase 6.
                  </>
                ) : (
                  <>No open repair tickets or maintenance dispatches for this facility.</>
                )}
              </p>
            </Card>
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
