import React, { useState } from 'react';
import type { MaintenanceRequest, MaintenanceStatus, MaintenancePriority } from './types';
import type { PhotoAttachment } from '@/features/inspections/types';
import { useMaintenance } from './MaintenanceContext';
import { useAuth } from '@/features/auth';
import { STATUS_ORDER, STATUS_LABELS } from './statusLifecycle';
import { Button, Card, Badge, Textarea, Input } from '@/components/ui';
import {
  X,
  Calendar,
  User,
  Building,
  CheckCircle2,
  Clock,
  Camera,
  Layers,
  ArrowRight,
  ShieldCheck,
  Wrench,
  Check,
  AlertCircle,
  RotateCcw,
  AlertTriangle,
  History,
} from 'lucide-react';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
  SchoolIllustration,
} from '@/assets/illustrations';

interface MaintenanceDetailModalProps {
  request: MaintenanceRequest | null;
  onClose: () => void;
  onViewInspection?: (inspectionId: string) => void;
  onViewFinding?: (findingId: string) => void;
}

export function MaintenanceDetailModal({
  request,
  onClose,
  onViewInspection,
  onViewFinding,
}: MaintenanceDetailModalProps) {
  const {
    transitionRequestStatus,
    verifyRepair,
    resolveRequest,
    addWorkUpdate,
    assignRequest,
    staffMembers,
  } = useMaintenance();
  const { user } = useAuth();

  // Action form state
  const [activeAction, setActiveAction] = useState<
    'none' | 'add_note' | 'complete' | 'verify' | 'reassign' | 'rework' | 'resolve'
  >('none');
  const [actionNotes, setActionNotes] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [attachedPhotos, setAttachedPhotos] = useState<PhotoAttachment[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [resolutionNotice, setResolutionNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!request || !user) return null;

  const isAdmin = user.role === 'org_admin' || user.role === 'school_admin';
  const isAssignedTech = request.assignedStaffId === user.id || user.role === 'maintenance';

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

  const getPriorityBadge = (priority: MaintenancePriority) => {
    switch (priority) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-300">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            Critical Priority
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
            High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-yellow-100 text-yellow-900 border border-yellow-300">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-600" />
            Medium Priority
          </span>
        );
      case 'low':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-mint text-forest border border-forest/20">
            <span className="w-1.5 h-1.5 rounded-full bg-forest" />
            Low Priority
          </span>
        );
    }
  };

  const getStatusBadge = (status: MaintenanceStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-charcoal/10 text-charcoal border border-charcoal/20">
            Open Pool
          </span>
        );
      case 'assigned':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
            Assigned
          </span>
        );
      case 'acknowledged':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200">
            Acknowledged
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300">
            <Clock size={12} className="animate-spin" />
            In Progress
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-300">
            Pending Verification
          </span>
        );
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800 border border-teal-300">
            <ShieldCheck size={12} />
            Verified
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-mint text-forest border border-forest/30">
            <CheckCircle2 size={12} />
            Resolved & Closed
          </span>
        );
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    const newPhotos: PhotoAttachment[] = files.map((file) => ({
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    }));
    setAttachedPhotos((prev) => [...prev, ...newPhotos]);
  };

  const removePhoto = (id: string) => {
    setAttachedPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  // Direct status transitions
  const handleAcknowledge = () => {
    setActionError(null);
    const res = transitionRequestStatus(
      request.id,
      'acknowledged',
      'Technician acknowledged work order and confirmed scheduled response.'
    );
    if (!res.success) setActionError(res.error || 'Failed to acknowledge.');
  };

  const handleStartWork = () => {
    setActionError(null);
    const res = transitionRequestStatus(
      request.id,
      'in_progress',
      'Technician arrived on-site and commenced repair operations.'
    );
    if (!res.success) setActionError(res.error || 'Failed to start work.');
  };

  // Action submit handlers
  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setResolutionNotice(null);
    setIsSubmitting(true);

    if (activeAction === 'add_note') {
      const res = addWorkUpdate(request.id, actionNotes, attachedPhotos);
      setIsSubmitting(false);
      if (res.success) {
        setActiveAction('none');
        setActionNotes('');
        setAttachedPhotos([]);
      } else {
        setActionError(res.error || 'Failed to add update.');
      }
    } else if (activeAction === 'complete') {
      if (!actionNotes.trim()) {
        setActionError('Please provide detailed completion notes describing the repair work completed.');
        setIsSubmitting(false);
        return;
      }
      const res = transitionRequestStatus(request.id, 'completed', actionNotes, attachedPhotos);
      setIsSubmitting(false);
      if (res.success) {
        setActiveAction('none');
        setActionNotes('');
        setAttachedPhotos([]);
      } else {
        setActionError(res.error || 'Failed to submit completion.');
      }
    } else if (activeAction === 'verify') {
      if (!actionNotes.trim()) {
        setActionError('Please provide administrative verification observations.');
        setIsSubmitting(false);
        return;
      }
      const res = verifyRepair(request.id, true, actionNotes);
      setIsSubmitting(false);
      if (res.success) {
        setActiveAction('none');
        setActionNotes('');
      } else {
        setActionError(res.error || 'Failed to verify work.');
      }
    } else if (activeAction === 'rework') {
      if (!actionNotes.trim()) {
        setActionError('Please specify the defect or deficiency requiring rework.');
        setIsSubmitting(false);
        return;
      }
      const res = verifyRepair(request.id, false, actionNotes);
      setIsSubmitting(false);
      if (res.success) {
        setActiveAction('none');
        setActionNotes('');
      } else {
        setActionError(res.error || 'Failed to request rework.');
      }
    } else if (activeAction === 'resolve') {
      const res = resolveRequest(request.id, actionNotes);
      setIsSubmitting(false);
      if (res.success) {
        setActiveAction('none');
        setActionNotes('');
        if (res.assessment) {
          setResolutionNotice(
            `Work order closed. Centralized Recovery Assessment: Facility status calculated as "${res.assessment.calculatedStatus.toUpperCase()}" (${res.assessment.reason})`
          );
        }
      } else {
        setActionError(res.error || 'Failed to resolve work order.');
      }
    } else if (activeAction === 'reassign') {
      if (!selectedStaffId) {
        setActionError('Please select a technician.');
        setIsSubmitting(false);
        return;
      }
      const res = assignRequest(request.id, selectedStaffId, actionNotes);
      setIsSubmitting(false);
      if (res.success) {
        setActiveAction('none');
        setActionNotes('');
        setSelectedStaffId('');
      } else {
        setActionError(res.error || 'Failed to reassign.');
      }
    }
  };

  const currentStatusIdx = STATUS_ORDER.indexOf(request.status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="maint-detail-title"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-forest/10 flex items-center justify-center text-forest shrink-0">
              {getIllustration(request.facilityType)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                {getPriorityBadge(request.priority)}
                {getStatusBadge(request.status)}
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-charcoal/10 text-charcoal">
                  #{request.id}
                </span>
                <Badge size="sm" color="forest" className="capitalize">
                  {request.facilityType.replace('_', ' ')}
                </Badge>
              </div>
              <h2 id="maint-detail-title" className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                {request.title}
              </h2>
              <p className="text-xs text-charcoal/60 flex items-center gap-2 mt-0.5">
                <span className="font-mono font-semibold">{request.facilityCode}</span>
                <span>&bull;</span>
                <span>{request.facilityName}</span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 font-medium text-charcoal/75">
                  <Building size={12} className="text-forest" />
                  {request.schoolName}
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

          {/* Action Error Banner */}
          {actionError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Resolution & Recovery Notice */}
          {resolutionNotice && (
            <div className="p-3.5 bg-mint/40 border border-forest/30 rounded-xl flex items-start gap-2.5 text-xs text-forest">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
              <span className="font-medium">{resolutionNotice}</span>
            </div>
          )}

          {/* Active Rework Alert Banner (if rework was ordered) */}
          {(request.reworkCount ?? 0) > 0 && request.status !== 'resolved' && (
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-amber-900 font-bold uppercase tracking-wider">
                <AlertTriangle size={15} />
                <span>Rework Required (Round #{request.reworkCount})</span>
              </div>
              <p className="text-charcoal/80">
                <strong>Administrator Rejection Reason:</strong> "{request.lastRejectionReason}"
              </p>
              <p className="text-[11px] text-charcoal/60">
                Technician must rectify stated deficiencies and re-submit completion evidence for verification.
              </p>
            </div>
          )}

          {/* Work Status Lifecycle Stepper */}
          <div className="p-4 rounded-xl bg-ivory/60 border border-charcoal/8 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-charcoal/50 uppercase tracking-wider">
              <span>Work Lifecycle Progress</span>
              <span className="text-forest font-semibold">
                Step {currentStatusIdx + 1} of {STATUS_ORDER.length}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {STATUS_ORDER.map((st, idx) => {
                const isPassed = idx < currentStatusIdx;
                const isCurrent = idx === currentStatusIdx;
                return (
                  <div key={st} className="flex flex-col items-center gap-1">
                    <div
                      className={`w-full h-2 rounded-full transition-all ${
                        isCurrent
                          ? 'bg-forest ring-2 ring-forest/30'
                          : isPassed
                          ? 'bg-forest/70'
                          : 'bg-charcoal/15'
                      }`}
                    />
                    <span
                      className={`text-[9px] font-medium truncate w-full text-center ${
                        isCurrent
                          ? 'text-forest font-bold'
                          : isPassed
                          ? 'text-charcoal/80'
                          : 'text-charcoal/40'
                      }`}
                    >
                      {STATUS_LABELS[st]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Metadata Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <Calendar size={13} className="text-forest" />
                <span>Created</span>
              </div>
              <p className="font-semibold text-charcoal">
                {request.createdAt.split('T')[0]}
              </p>
              <p className="text-[10px] text-charcoal/50">
                By {request.createdBy.name}
              </p>
            </Card>

            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <User size={13} className="text-forest" />
                <span>Assigned Technician</span>
              </div>
              <p className="font-semibold text-charcoal">
                {request.assignedStaffName || 'Unassigned (Open)'}
              </p>
              <p className="text-[10px] text-charcoal/50">
                {request.assignedAt ? `Dispatched ${request.assignedAt.split(' ')[0]}` : 'Awaiting dispatch'}
              </p>
            </Card>

            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <Clock size={13} className="text-forest" />
                <span>Target Due Date</span>
              </div>
              <p className={`font-semibold ${
                request.dueDate && new Date(request.dueDate) < new Date() && request.status !== 'resolved'
                  ? 'text-red-700 font-bold'
                  : 'text-charcoal'
              }`}>
                {request.dueDate || 'Standard SLA'}
              </p>
              <p className="text-[10px] text-charcoal/50">
                {request.status === 'resolved' ? 'Resolved' : 'Active work order'}
              </p>
            </Card>

            <Card className="p-3 bg-ivory/60 border-charcoal/6 space-y-1">
              <div className="flex items-center gap-1 text-charcoal/45">
                <Layers size={13} className="text-forest" />
                <span>Origin</span>
              </div>
              <p className="font-semibold text-charcoal">
                {request.findingId ? 'Audit Finding' : 'Direct Manual'}
              </p>
              <p className="text-[10px] text-charcoal/50 font-mono truncate">
                {request.findingId || 'Manual Report'}
              </p>
            </Card>
          </div>

          {/* Problem Description Callout */}
          <div className="p-4 rounded-xl border border-charcoal/10 bg-ivory/50 space-y-1.5">
            <span className="text-[11px] font-bold text-forest uppercase tracking-wider block">
              Problem Description & Repair Scope
            </span>
            <p className="text-xs text-charcoal/80 whitespace-pre-line leading-relaxed">
              {request.description}
            </p>
          </div>

          {/* Links to Origin Finding and Inspection if applicable */}
          {request.findingId && (
            <div className="p-3.5 bg-mint/15 border border-forest/20 rounded-xl flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-forest">Linked Inspection Finding</p>
                <p className="text-[11px] text-charcoal/65">
                  Originates from finding <span className="font-mono">{request.findingId}</span>
                  {request.inspectionId && ` (Audit: ${request.inspectionId})`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onViewInspection && request.inspectionId && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      onClose();
                      onViewInspection(request.inspectionId!);
                    }}
                    className="text-xs text-charcoal/70"
                  >
                    View Audit
                  </Button>
                )}
                {onViewFinding && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onClose();
                      onViewFinding(request.findingId!);
                    }}
                    className="text-xs gap-1"
                  >
                    <span>View Finding</span>
                    <ArrowRight size={12} />
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Completion Details Review (if completed/verified/resolved) */}
          {request.completionDetails && (
            <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-950 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-purple-700" />
                  <span>Technician Completion Evidence</span>
                </span>
                <span className="text-[11px] text-purple-800">
                  {request.completionDetails.completedAt}
                </span>
              </div>
              <p className="text-charcoal/80 leading-relaxed font-medium">
                "{request.completionDetails.completionNotes}"
              </p>
              {request.completionDetails.photos && request.completionDetails.photos.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-purple-200/60">
                  <span className="text-[11px] font-bold text-purple-900 flex items-center gap-1">
                    <Camera size={12} />
                    <span>Attached Repair Evidence ({request.completionDetails.photos.length})</span>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {request.completionDetails.photos.map((p) => (
                      <div
                        key={p.id}
                        className="relative rounded-lg overflow-hidden border border-purple-200 bg-white aspect-4/3"
                      >
                        <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 inset-x-0 p-1 bg-charcoal/70 text-white text-[9px] truncate">
                          {p.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Verification Details (if verified/resolved) */}
          {request.verificationDetails && (
            <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/50 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-teal-950 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-teal-700" />
                  <span>Administrator Sign-off & Verification</span>
                </span>
                <span className="text-[11px] text-teal-800">
                  {request.verificationDetails.verifiedAt}
                </span>
              </div>
              <p className="text-charcoal/80 leading-relaxed">
                "{request.verificationDetails.verificationNotes}"
              </p>
              <p className="text-[10px] text-teal-900 font-semibold mt-1">
                Verified By: {request.verificationDetails.verifiedBy}
              </p>
            </div>
          )}

          {/* Rejection / Rework History (if any) */}
          {request.rejectionHistory && request.rejectionHistory.length > 0 && (
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-900 font-bold uppercase tracking-wider text-[11px]">
                <History size={13} />
                <span>Rework & Rejection Audit Log ({request.rejectionHistory.length})</span>
              </div>
              <div className="divide-y divide-amber-200/60">
                {request.rejectionHistory.map((rej) => (
                  <div key={rej.id} className="py-2 space-y-0.5">
                    <div className="flex items-center justify-between text-[11px] text-amber-950 font-semibold">
                      <span>Rejected by {rej.rejectedBy}</span>
                      <span className="text-charcoal/50 text-[10px]">{rej.rejectedAt}</span>
                    </div>
                    <p className="text-charcoal/80 italic">"{rej.reason}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Work Updates & Historical Log */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={13} className="text-forest" />
                <span>Chronological Work Updates ({request.workUpdates.length})</span>
              </h3>
              {activeAction === 'none' && request.status !== 'resolved' && (
                <button
                  type="button"
                  onClick={() => setActiveAction('add_note')}
                  className="text-xs font-semibold text-forest hover:underline cursor-pointer"
                >
                  + Add Progress Note
                </button>
              )}
            </div>

            <div className="divide-y divide-charcoal/8 border border-charcoal/8 rounded-xl overflow-hidden bg-white text-xs">
              {request.workUpdates.map((wu) => (
                <div key={wu.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-charcoal/50 text-[11px]">
                    <span className="font-semibold text-charcoal flex items-center gap-1">
                      <User size={11} className="text-forest" />
                      {wu.authorName} ({wu.authorRole.replace('_', ' ')})
                    </span>
                    <span>{wu.timestamp}</span>
                  </div>
                  <p className="text-charcoal/80 leading-relaxed font-sans">{wu.notes}</p>
                  {wu.photos && wu.photos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {wu.photos.map((p) => (
                        <div
                          key={p.id}
                          className="w-16 h-12 rounded-lg border border-charcoal/15 overflow-hidden bg-ivory"
                        >
                          <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Action Trigger Forms (Add Note, Complete, Verify, Reassign, Rework, Resolve) */}
          {activeAction !== 'none' && (
            <Card className="p-4 bg-ivory border-forest/30 space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-serif font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                  {activeAction === 'add_note' && 'Add Progress Note'}
                  {activeAction === 'complete' && 'Submit Repair Completion Evidence'}
                  {activeAction === 'verify' && 'Approve Physical Repair Verification'}
                  {activeAction === 'rework' && 'Reject Repair & Mandate Rework'}
                  {activeAction === 'resolve' && 'Confirm Work Order Resolution & Closure'}
                  {activeAction === 'reassign' && 'Reassign Technician'}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAction('none');
                    setActionNotes('');
                    setAttachedPhotos([]);
                  }}
                  className="text-xs text-charcoal/50 hover:text-charcoal cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {activeAction === 'reassign' ? (
                <div className="space-y-3">
                  <label htmlFor="reassign-select" className="block text-xs font-bold text-charcoal">
                    Select New Maintenance Technician:
                  </label>
                  <select
                    id="reassign-select"
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-charcoal/20 rounded-lg text-xs"
                  >
                    <option value="">-- Choose Technician --</option>
                    {staffMembers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.roleTitle}) - {s.activeRequestsCount} active tasks
                      </option>
                    ))}
                  </select>
                  <Input
                    placeholder="Optional reassignment note..."
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                  />
                </div>
              ) : activeAction === 'resolve' ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-mint/30 border border-forest/20 rounded-xl space-y-1 text-charcoal">
                    <p className="font-semibold text-forest">Facility Recovery Synchronization</p>
                    <p className="text-[11px] text-charcoal/75">
                      Closing this verified work order will update finding <strong>#{request.findingId || request.id}</strong> to <em>Resolved</em> and evaluate the facility's operational status against all remaining active findings.
                    </p>
                  </div>
                  <Input
                    placeholder="Optional final closure note..."
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <Textarea
                    rows={3}
                    placeholder={
                      activeAction === 'complete'
                        ? 'Describe what parts were replaced, repairs conducted, and operational confirmation...'
                        : activeAction === 'verify'
                        ? 'Enter physical verification notes and sign-off criteria confirming the repair is sound...'
                        : activeAction === 'rework'
                        ? 'Explain why the repair is incomplete or what defects remain to be corrected...'
                        : 'Enter progress observations, parts requisition status, or on-site updates...'
                    }
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    required
                  />

                  {/* Photo attachments for add_note or complete */}
                  {(activeAction === 'complete' || activeAction === 'add_note') && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-charcoal flex items-center gap-1.5 cursor-pointer">
                          <Camera size={13} className="text-forest" />
                          <span>Attach Repair Photographs (Optional)</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handlePhotoUpload}
                          />
                        </label>
                        <span className="text-[10px] text-charcoal/50">Local preview</span>
                      </div>

                      {attachedPhotos.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {attachedPhotos.map((photo) => (
                            <div
                              key={photo.id}
                              className="relative w-16 h-14 rounded-lg overflow-hidden border border-charcoal/20"
                            >
                              <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => removePhoto(photo.id)}
                                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-charcoal/80 text-white flex items-center justify-center text-[10px]"
                              >
                                &times;
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-charcoal/8">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setActiveAction('none');
                    setActionNotes('');
                    setAttachedPhotos([]);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  isLoading={isSubmitting}
                  onClick={handleActionSubmit}
                >
                  {activeAction === 'complete'
                    ? 'Submit Completion'
                    : activeAction === 'verify'
                    ? 'Confirm Verification'
                    : activeAction === 'rework'
                    ? 'Dispatch for Rework'
                    : activeAction === 'resolve'
                    ? 'Confirm & Resolve'
                    : activeAction === 'reassign'
                    ? 'Confirm Reassignment'
                    : 'Save Note'}
                </Button>
              </div>
            </Card>
          )}

          {/* Maintenance Role Guard Warning if completed */}
          {user.role === 'maintenance' && request.status === 'completed' && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900 flex items-start gap-2">
              <ShieldCheck size={16} className="text-purple-700 shrink-0 mt-0.5" />
              <span>
                <strong>Audit Compliance:</strong> Completion details submitted. Under JALSETU governance, technicians cannot self-verify repairs. An authorized School or Org Administrator will review photographic evidence to verify and close this work order.
              </span>
            </div>
          )}

        </div>

        {/* Action Bar Footer */}
        <div className="px-6 py-4 bg-ivory/60 border-t border-charcoal/8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {isAdmin && request.status !== 'resolved' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveAction('reassign')}
                className="text-xs"
              >
                Reassign Tech
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Technician Workflow Actions */}
            {isAssignedTech && request.status === 'assigned' && (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Check size={14} />}
                onClick={handleAcknowledge}
                className="text-xs"
              >
                Acknowledge Work Order
              </Button>
            )}

            {isAssignedTech && (request.status === 'acknowledged' || request.status === 'assigned') && (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Wrench size={14} />}
                onClick={handleStartWork}
                className="text-xs"
              >
                Start On-site Work
              </Button>
            )}

            {isAssignedTech && request.status === 'in_progress' && (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<CheckCircle2 size={14} />}
                onClick={() => setActiveAction('complete')}
                className="text-xs"
              >
                Submit Completion
              </Button>
            )}

            {/* Administrator Verification Actions */}
            {isAdmin && request.status === 'completed' && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<RotateCcw size={14} />}
                  onClick={() => setActiveAction('rework')}
                  className="text-xs text-amber-900 border-amber-300 hover:bg-amber-50"
                >
                  Request Rework
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<ShieldCheck size={14} />}
                  onClick={() => setActiveAction('verify')}
                  className="text-xs bg-teal-800 hover:bg-teal-900"
                >
                  Verify Repair Evidence
                </Button>
              </>
            )}

            {isAdmin && request.status === 'verified' && (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<CheckCircle2 size={14} />}
                onClick={() => setActiveAction('resolve')}
                className="text-xs"
              >
                Resolve & Close Work Order
              </Button>
            )}

            <Button size="sm" variant="outline" onClick={onClose} className="text-xs">
              Close
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}
