import type { InspectionRecord, InspectionFinding } from './types';
import { CATEGORY_CHECKLISTS } from './checklists';
import { useInspections } from './InspectionContext';
import { Button, Card, StatusBadge, Badge } from '@/components/ui';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
  SchoolIllustration,
} from '@/assets/illustrations';
import {
  X,
  Calendar,
  User,
  Building,
  ClipboardCheck,
  Camera,
  Info,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

interface InspectionDetailModalProps {
  inspection: InspectionRecord | null;
  onClose: () => void;
  onSelectFinding?: (finding: InspectionFinding) => void;
}

export function InspectionDetailModal({
  inspection,
  onClose,
  onSelectFinding,
}: InspectionDetailModalProps) {
  const { findings } = useInspections();

  if (!inspection) return null;

  const questions =
    CATEGORY_CHECKLISTS[inspection.facilityType] || CATEGORY_CHECKLISTS.drinking_water;

  // Filter findings associated with this inspection
  const inspectionFindings = findings.filter((f) => f.inspectionId === inspection.id);

  const getIllustration = (type: string) => {
    switch (type) {
      case 'drinking_water':
        return <WaterIllustration size={32} />;
      case 'handwashing':
        return <HandwashIllustration size={32} />;
      case 'toilet':
        return <SanitationIllustration size={32} />;
      default:
        return <SchoolIllustration size={32} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspection-detail-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-mint/50 flex items-center justify-center text-forest shrink-0">
              {getIllustration(inspection.facilityType)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/10 text-charcoal">
                  {inspection.facilityCode}
                </span>
                <StatusBadge status={inspection.outcomeStatus} size="sm" />
                <Badge size="sm" color="forest" className="capitalize">
                  {inspection.facilityType.replace('_', ' ')}
                </Badge>
              </div>
              <h2 id="inspection-detail-title" className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                {inspection.facilityName}
              </h2>
              <p className="text-xs text-charcoal/55 flex items-center gap-1.5 mt-0.5">
                <Building size={12} className="text-forest" />
                <span>{inspection.schoolName}</span>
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

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Audit Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <Calendar size={13} className="text-forest" />
                <span>Audit Date & Time</span>
              </div>
              <p className="font-semibold text-charcoal">
                {inspection.inspectionDate} &bull; {inspection.inspectionTime}
              </p>
            </Card>

            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <User size={13} className="text-forest" />
                <span>Auditor Name</span>
              </div>
              <p className="font-semibold text-charcoal">{inspection.inspectorName}</p>
              <p className="text-[10px] text-charcoal/50 capitalize">
                {inspection.inspectorRole.replace('_', ' ')}
              </p>
            </Card>

            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <ClipboardCheck size={13} className="text-forest" />
                <span>Audit Reference ID</span>
              </div>
              <p className="font-mono text-xs font-semibold text-charcoal truncate">
                {inspection.id}
              </p>
            </Card>
          </div>

          {/* Outcome Reason */}
          <div className="p-3.5 bg-mint/20 border border-forest/20 rounded-xl text-xs space-y-1">
            <span className="font-bold text-forest uppercase tracking-wider text-[10px]">
              Audit Determination
            </span>
            <p className="font-semibold text-charcoal">{inspection.statusReason}</p>
          </div>

          {/* Identified Findings from this Inspection */}
          {inspectionFindings.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-serif font-bold text-red-900 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-red-700" />
                  <span>Actionable Findings Generated ({inspectionFindings.length})</span>
                </h3>
              </div>
              <div className="space-y-2">
                {inspectionFindings.map((finding) => (
                  <div
                    key={finding.id}
                    className="p-3 rounded-xl border border-red-200 bg-red-50/40 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          finding.severity === 'critical'
                            ? 'bg-red-200 text-red-900'
                            : finding.severity === 'high'
                            ? 'bg-amber-200 text-amber-900'
                            : finding.severity === 'medium'
                            ? 'bg-yellow-200 text-yellow-900'
                            : 'bg-mint text-forest'
                        }`}>
                          {finding.severity}
                        </span>
                        <span className="font-semibold text-charcoal">
                          {finding.questionText}
                        </span>
                      </div>
                      <p className="text-[11px] text-charcoal/60">
                        Status: <strong className="capitalize">{finding.followUpStatus.replace('_', ' ')}</strong>
                      </p>
                    </div>
                    {onSelectFinding && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          onClose();
                          onSelectFinding(finding);
                        }}
                        className="text-forest hover:text-forest shrink-0 gap-1 text-xs"
                      >
                        <span>View Issue</span>
                        <ArrowRight size={13} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Checklist Responses Breakdown */}
          <div className="space-y-2">
            <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider">
              Recorded Checklist Items
            </h3>
            <div className="divide-y divide-charcoal/8 border border-charcoal/8 rounded-xl overflow-hidden bg-white text-xs">
              {questions.map((q) => {
                const ans = inspection.responses[q.id] || 'unknown';
                const isFailing = ans === q.failingResponse;
                return (
                  <div
                    key={q.id}
                    className={`p-3 flex items-center justify-between gap-3 ${
                      isFailing ? 'bg-red-50/40' : ''
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        {isFailing && <AlertTriangle size={13} className="text-red-600 shrink-0" />}
                        <span className={`font-medium ${isFailing ? 'text-red-950 font-semibold' : 'text-charcoal/80'}`}>
                          {q.text}
                        </span>
                      </div>
                      {q.guidance && (
                        <p className="text-[10px] text-charcoal/50">{q.guidance}</p>
                      )}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase shrink-0 ${
                        ans === 'yes'
                          ? isFailing
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : 'bg-mint text-forest'
                          : ans === 'no'
                          ? isFailing
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : 'bg-mint text-forest'
                          : ans === 'na'
                          ? 'bg-charcoal/10 text-charcoal/70'
                          : 'bg-charcoal/20 text-charcoal'
                      }`}
                    >
                      {ans}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Observations */}
          {inspection.observations && (
            <div className="space-y-1.5 text-xs">
              <h3 className="font-serif font-bold text-charcoal uppercase tracking-wider text-xs">
                Field Observations & Notes
              </h3>
              <p className="p-3.5 rounded-xl bg-ivory/60 border border-charcoal/8 text-charcoal/75 italic leading-relaxed">
                "{inspection.observations}"
              </p>
            </div>
          )}

          {/* Attached Photographs */}
          {inspection.photos && inspection.photos.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                <Camera size={14} className="text-forest" />
                <span>Photographic Evidence ({inspection.photos.length})</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {inspection.photos.map((p) => (
                  <div
                    key={p.id}
                    className="relative rounded-xl overflow-hidden border border-charcoal/10 bg-ivory aspect-4/3"
                  >
                    <img
                      src={p.url}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 p-1.5 bg-charcoal/70 text-white text-[10px] truncate">
                      {p.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regulatory Disclaimer */}
          <div className="p-3 bg-mint/15 border border-forest/15 rounded-xl text-[11px] text-charcoal/65 flex items-start gap-2">
            <Info size={14} className="text-forest shrink-0 mt-0.5" />
            <span>
              <strong>Regulatory Standard:</strong> This inspection verifies physical and operational readiness. Water potability certification requires formal laboratory water tests.
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-ivory/60 border-t border-charcoal/8 flex items-center justify-end">
          <Button size="md" variant="primary" onClick={onClose}>
            Close Record
          </Button>
        </div>

      </div>
    </div>
  );
}
