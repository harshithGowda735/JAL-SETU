import React, { useState } from 'react';
import type { InspectionFinding, FollowUpStatus, FindingSeverity } from './types';
import { useInspections } from './InspectionContext';
import { useMaintenance, CreateMaintenanceRequestModal, MaintenanceDetailModal } from '@/features/maintenance';
import type { MaintenanceRequest } from '@/features/maintenance';
import { useAuth } from '@/features/auth';
import { Button, Card, Badge } from '@/components/ui';
import {
  X,
  Calendar,
  User,
  Building,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Camera,
  Layers,
  ArrowRight,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
  SchoolIllustration,
} from '@/assets/illustrations';

interface FindingDetailModalProps {
  finding: InspectionFinding | null;
  onClose: () => void;
  onViewInspection?: (inspectionId: string) => void;
}

export function FindingDetailModal({
  finding,
  onClose,
  onViewInspection,
}: FindingDetailModalProps) {
  const { updateFindingFollowUpStatus, inspections } = useInspections();
  const { requests } = useMaintenance();
  const { user } = useAuth();

  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [selectedMaintForDetail, setSelectedMaintForDetail] = useState<MaintenanceRequest | null>(null);

  if (!finding) return null;

  const originalInspection = inspections.find((i) => i.id === finding.inspectionId);

  // Check if an existing maintenance request is linked to this finding
  const linkedMaintenanceRequest = requests.find((r) => r.findingId === finding.id);

  // Can maintenance staff or users edit status?
  // Requirements: School admin, org admin, or inspector can update follow-up status.
  const canUpdateStatus = user?.role !== 'maintenance';
  const canDispatchMaintenance = user?.role === 'org_admin' || user?.role === 'school_admin';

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

  const getSeverityBadge = (severity: FindingSeverity) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-300">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            Critical Severity
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
            High Severity
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-yellow-100 text-yellow-900 border border-yellow-300">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-600" />
            Medium Severity
          </span>
        );
      case 'low':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-mint text-forest border border-forest/20">
            <span className="w-1.5 h-1.5 rounded-full bg-forest" />
            Low Severity
          </span>
        );
    }
  };

  const getFollowUpStatusBadge = (status: FollowUpStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <AlertTriangle size={12} />
            Open
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Eye size={12} />
            Under Review
          </span>
        );
      case 'acknowledged':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock size={12} />
            Acknowledged
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-mint/50 text-forest border border-forest/30">
            <CheckCircle2 size={12} />
            Resolved
          </span>
        );
    }
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateFindingFollowUpStatus(finding.id, e.target.value as FollowUpStatus);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="finding-detail-title"
      >
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
          
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 bg-ivory border-b border-charcoal/8">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-peach/40 flex items-center justify-center text-forest shrink-0">
                {getIllustration(finding.facilityType)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {getSeverityBadge(finding.severity)}
                  {getFollowUpStatusBadge(finding.followUpStatus)}
                  <Badge size="sm" color="forest" className="capitalize">
                    {finding.facilityType.replace('_', ' ')}
                  </Badge>
                </div>
                <h2 id="finding-detail-title" className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                  Issue Finding #{finding.id.split('-').slice(-2).join('-')}
                </h2>
                <p className="text-xs text-charcoal/60 flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-semibold">{finding.facilityCode}</span>
                  <span>&bull;</span>
                  <span>{finding.facilityName}</span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1">
                    <Building size={11} className="text-forest" />
                    {finding.schoolName}
                  </span>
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

          {/* Content Body */}
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">

            {/* Failed Checklist Summary Callout */}
            <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 space-y-2">
              <div className="flex items-center gap-2 text-red-800 text-xs font-bold uppercase tracking-wider">
                <AlertTriangle size={15} />
                Failed Inspection Item
              </div>
              <p className="text-sm font-semibold text-charcoal font-serif">
                "{finding.questionText}"
              </p>
              <p className="text-xs text-charcoal/70">
                {finding.description}
              </p>
            </div>

            {/* Linked Maintenance Work Order Status Card */}
            {linkedMaintenanceRequest ? (
              <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Wrench size={14} className="text-purple-800" />
                    <span className="font-bold text-purple-950 uppercase tracking-wider text-[11px]">
                      Linked Maintenance Work Order
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-200 text-purple-900">
                      {linkedMaintenanceRequest.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="font-semibold text-charcoal">
                    #{linkedMaintenanceRequest.id} &bull; {linkedMaintenanceRequest.title}
                  </p>
                  <p className="text-[11px] text-charcoal/60">
                    Assigned: {linkedMaintenanceRequest.assignedStaffName || 'Unassigned'}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedMaintForDetail(linkedMaintenanceRequest)}
                  className="shrink-0 gap-1 text-xs text-purple-900 border-purple-300 hover:bg-purple-100"
                >
                  <span>Manage Work Order</span>
                  <ArrowRight size={12} />
                </Button>
              </div>
            ) : canDispatchMaintenance && finding.followUpStatus !== 'resolved' ? (
              <div className="p-4 bg-forest/5 border border-forest/20 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-forest uppercase tracking-wider text-[11px] block mb-0.5">
                    Dispatch Repair Work Order
                  </span>
                  <p className="text-charcoal/70 text-[11px]">
                    Convert this verified checklist failure into an actionable maintenance work order for field technicians.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Wrench size={13} />}
                  onClick={() => setIsDispatchModalOpen(true)}
                  className="shrink-0 text-xs"
                >
                  Dispatch Maintenance
                </Button>
              </div>
            ) : null}

            {/* Metadata Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
                <div className="flex items-center gap-1 text-charcoal/45">
                  <Calendar size={13} className="text-forest" />
                  <span>Date Reported</span>
                </div>
                <p className="font-semibold text-charcoal">{finding.dateReported}</p>
              </Card>

              <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
                <div className="flex items-center gap-1 text-charcoal/45">
                  <User size={13} className="text-forest" />
                  <span>Reported By</span>
                </div>
                <p className="font-semibold text-charcoal">{finding.inspectorName}</p>
                <p className="text-[10px] text-charcoal/50 capitalize">
                  {finding.inspectorRole.replace('_', ' ')}
                </p>
              </Card>

              <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1 col-span-2 sm:col-span-1">
                <div className="flex items-center gap-1 text-charcoal/45">
                  <Layers size={13} className="text-forest" />
                  <span>Finding ID</span>
                </div>
                <p className="font-mono text-[11px] font-semibold text-charcoal truncate">
                  {finding.id}
                </p>
              </Card>
            </div>

            {/* Follow-up Status Action */}
            <div className="p-4 bg-ivory rounded-xl border border-charcoal/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <label htmlFor="followup-select" className="text-xs font-bold text-charcoal block mb-0.5">
                  Finding Follow-up Status
                </label>
                <p className="text-[11px] text-charcoal/55">
                  Track resolution progress across administration and site staff.
                </p>
              </div>
              {canUpdateStatus ? (
                <select
                  id="followup-select"
                  value={finding.followUpStatus}
                  onChange={handleStatusChange}
                  className="w-full sm:w-auto px-3 py-1.5 text-xs font-semibold rounded-lg border border-charcoal/20 bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest cursor-pointer"
                >
                  <option value="open">Open (Action Needed)</option>
                  <option value="under_review">Under Review</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="resolved">Resolved (Closed)</option>
                </select>
              ) : (
                <div className="text-xs text-charcoal/50 italic">
                  Maintenance staff cannot modify finding status.
                </div>
              )}
            </div>

            {/* Observations if available */}
            {finding.observations && (
              <div className="space-y-1.5 text-xs">
                <h4 className="font-serif font-bold text-charcoal uppercase tracking-wider text-xs">
                  Auditor Observations & Notes
                </h4>
                <p className="p-3.5 rounded-xl bg-ivory/60 border border-charcoal/8 text-charcoal/75 italic leading-relaxed">
                  "{finding.observations}"
                </p>
              </div>
            )}

            {/* Attached Evidence Photographs */}
            {finding.photos && finding.photos.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                  <Camera size={14} className="text-forest" />
                  <span>Associated Audit Evidence ({finding.photos.length})</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {finding.photos.map((p) => (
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

            {/* Link to Original Inspection */}
            <div className="p-4 bg-mint/15 border border-forest/20 rounded-xl flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-forest">Original Inspection Record</p>
                <p className="text-[11px] text-charcoal/65 mt-0.5">
                  Inspection Ref: <span className="font-mono">{finding.inspectionId}</span>
                  {originalInspection ? ` (${originalInspection.inspectionDate})` : ''}
                </p>
              </div>
              {onViewInspection && originalInspection && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    onViewInspection(finding.inspectionId);
                  }}
                  className="shrink-0 gap-1.5 text-xs"
                >
                  <span>View Full Audit</span>
                  <ArrowRight size={13} />
                </Button>
              )}
            </div>

            {/* Immutable Historical Integrity Notice */}
            <div className="p-3 bg-ivory border border-charcoal/8 rounded-xl text-[11px] text-charcoal/60 flex items-start gap-2">
              <ShieldCheck size={14} className="text-forest shrink-0 mt-0.5" />
              <span>
                <strong>Audit Integrity:</strong> Findings preserve original inspection context. Modifying follow-up status does not alter original checklist records.
              </span>
            </div>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-ivory/60 border-t border-charcoal/8 flex items-center justify-end">
            <Button size="md" variant="primary" onClick={onClose}>
              Close Finding
            </Button>
          </div>

        </div>
      </div>

      {/* Nested Dispatch Modal */}
      <CreateMaintenanceRequestModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        prefillFinding={finding}
      />

      {/* Nested Maintenance Detail Modal */}
      <MaintenanceDetailModal
        request={selectedMaintForDetail}
        onClose={() => setSelectedMaintForDetail(null)}
      />
    </>
  );
}
