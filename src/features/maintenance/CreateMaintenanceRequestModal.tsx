import React, { useState, useEffect } from 'react';
import type { MaintenancePriority, NewMaintenanceRequestInput } from './types';
import type { InspectionFinding } from '@/features/inspections/types';
import { useMaintenance } from './MaintenanceContext';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { Button, Input, Textarea, Card, Badge } from '@/components/ui';
import {
  X,
  Wrench,
  AlertTriangle,
  Building,
  Droplets,
  User,
  Calendar,
  AlertCircle,
  FileText,
} from 'lucide-react';

interface CreateMaintenanceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefillFinding?: InspectionFinding | null;
  initialSchoolId?: string;
  initialFacilityId?: string;
  onSuccess?: (requestId: string) => void;
}

export function CreateMaintenanceRequestModal({
  isOpen,
  onClose,
  prefillFinding,
  initialSchoolId,
  initialFacilityId,
  onSuccess,
}: CreateMaintenanceRequestModalProps) {
  const { createRequest, staffMembers, requests } = useMaintenance();
  const { schools } = useSchools();
  const { facilities } = useFacilities();

  // Form State
  const [schoolId, setSchoolId] = useState<string>('');
  const [facilityId, setFacilityId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenancePriority>('medium');
  const [assignedStaffId, setAssignedStaffId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [duplicateReason, setDuplicateReason] = useState<string>('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize or reset form based on prefill
  useEffect(() => {
    if (!isOpen) {
      setFormError(null);
      return;
    }

    if (prefillFinding) {
      setSchoolId(prefillFinding.schoolId);
      setFacilityId(prefillFinding.facilityId);
      setTitle(`Repair: ${prefillFinding.questionText}`);
      setDescription(
        `${prefillFinding.description}${
          prefillFinding.observations ? `\n\nAuditor Note: "${prefillFinding.observations}"` : ''
        }`
      );
      setPriority(prefillFinding.severity as MaintenancePriority);

      // Default due date based on priority
      const today = new Date();
      const daysToAdd = prefillFinding.severity === 'critical' ? 2 : prefillFinding.severity === 'high' ? 4 : 7;
      today.setDate(today.getDate() + daysToAdd);
      setDueDate(today.toISOString().split('T')[0]);
    } else {
      setSchoolId(initialSchoolId || schools[0]?.id || '');
      setFacilityId(initialFacilityId || '');
      setTitle('');
      setDescription('');
      setPriority('medium');
      setAssignedStaffId('');
      setDuplicateReason('');

      const today = new Date();
      today.setDate(today.getDate() + 5);
      setDueDate(today.toISOString().split('T')[0]);
    }
  }, [isOpen, prefillFinding, initialSchoolId, initialFacilityId, schools]);

  if (!isOpen) return null;

  // Filter facilities available for the currently selected school
  const schoolFacilities = facilities.filter((f) => f.schoolId === schoolId);

  // Check if an existing active request exists for this finding or manual submission
  const existingActiveForFinding = prefillFinding
    ? requests.find(
        (r) => r.findingId === prefillFinding.id && r.status !== 'resolved'
      )
    : requests.find(
        (r) =>
          r.facilityId === facilityId &&
          title.trim() &&
          r.title.toLowerCase().trim() === title.toLowerCase().trim() &&
          r.status !== 'resolved'
      );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!schoolId) {
      setFormError('Please select a school campus.');
      return;
    }
    if (!facilityId) {
      setFormError('Please select a target facility asset.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please enter a concise work order title.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please provide a description of the deficiency or repair required.');
      return;
    }

    if (existingActiveForFinding && !duplicateReason.trim()) {
      setFormError(
        'An active request already exists for this finding. You must enter a documented duplicate reason to commission a second request.'
      );
      return;
    }

    setIsSubmitting(true);

    const input: NewMaintenanceRequestInput = {
      findingId: prefillFinding?.id,
      inspectionId: prefillFinding?.inspectionId,
      schoolId,
      facilityId,
      title: title.trim(),
      description: description.trim(),
      priority,
      assignedStaffId: assignedStaffId || undefined,
      dueDate: dueDate || undefined,
      duplicateReason: duplicateReason.trim() || undefined,
    };

    const result = createRequest(input);
    setIsSubmitting(false);

    if (result.success && result.request) {
      onSuccess?.(result.request.id);
      onClose();
    } else {
      setFormError(result.error || 'Failed to create maintenance request.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-maint-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest text-mint flex items-center justify-center shrink-0">
              <Wrench size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-semibold text-forest uppercase tracking-wider">
                  Maintenance Dispatch
                </span>
                {prefillFinding && (
                  <Badge size="sm" color="peach">
                    From Finding #{prefillFinding.id.split('-').slice(-2).join('-')}
                  </Badge>
                )}
              </div>
              <h2 id="create-maint-modal-title" className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                {prefillFinding ? 'Convert Finding to Repair Request' : 'Create New Maintenance Request'}
              </h2>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">

          {/* Form Error Alert */}
          {formError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Active Request Alert if prefilled from a finding with existing ticket */}
          {existingActiveForFinding && (
            <Card className="p-4 bg-amber-50/70 border-amber-300 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-900 font-bold uppercase tracking-wider">
                <AlertTriangle size={15} />
                <span>Existing Work Order Already Active</span>
              </div>
              <p className="text-charcoal/80 leading-relaxed">
                Work order <strong>#{existingActiveForFinding.id}</strong> (<em>"{existingActiveForFinding.title}"</em>) is currently <strong>{existingActiveForFinding.status.toUpperCase()}</strong>.
              </p>
              <div>
                <label className="block text-[11px] font-bold text-charcoal mb-1">
                  Documented Reason for Duplicate Request <span className="text-red-600">*</span>
                </label>
                <Input
                  placeholder="e.g., Secondary electrical fault discovered; separate civil contractor required..."
                  value={duplicateReason}
                  onChange={(e) => setDuplicateReason(e.target.value)}
                  required
                />
              </div>
            </Card>
          )}

          {/* School & Facility Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="school-select" className="block text-xs font-bold text-charcoal mb-1.5 flex items-center gap-1.5">
                <Building size={13} className="text-forest" />
                <span>School Campus</span>
              </label>
              <select
                id="school-select"
                value={schoolId}
                disabled={!!prefillFinding}
                onChange={(e) => {
                  setSchoolId(e.target.value);
                  setFacilityId('');
                }}
                className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 disabled:bg-charcoal/5 disabled:text-charcoal/60"
              >
                <option value="">-- Select School --</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="facility-select" className="block text-xs font-bold text-charcoal mb-1.5 flex items-center gap-1.5">
                <Droplets size={13} className="text-forest" />
                <span>Facility Asset</span>
              </label>
              <select
                id="facility-select"
                value={facilityId}
                disabled={!!prefillFinding}
                onChange={(e) => setFacilityId(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 disabled:bg-charcoal/5 disabled:text-charcoal/60"
              >
                <option value="">-- Select Facility Asset --</option>
                {schoolFacilities.map((f) => (
                  <option key={f.id} value={f.id}>
                    [{f.code}] {f.name} ({f.type.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Priority & Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="priority-select" className="block text-xs font-bold text-charcoal mb-1.5 flex items-center gap-1.5">
                <AlertTriangle size={13} className="text-forest" />
                <span>Urgency Priority Level</span>
              </label>
              <select
                id="priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
                className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
              >
                <option value="critical">Critical (Immediate dispatch - no water / sanitation hazard)</option>
                <option value="high">High (Urgent - hygiene, lack of soap, broken privacy latch)</option>
                <option value="medium">Medium (Standard - minor leaks, loose mountings)</option>
                <option value="low">Low (Preventative - sediment flush, minor cosmetic)</option>
              </select>
            </div>

            <div>
              <label htmlFor="duedate-input" className="block text-xs font-bold text-charcoal mb-1.5 flex items-center gap-1.5">
                <Calendar size={13} className="text-forest" />
                <span>Target Completion Due Date</span>
              </label>
              <Input
                id="duedate-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="req-title" className="block text-xs font-bold text-charcoal mb-1.5 flex items-center gap-1.5">
              <FileText size={13} className="text-forest" />
              <span>Work Order Title <span className="text-red-600">*</span></span>
            </label>
            <Input
              id="req-title"
              placeholder="e.g., Replace broken 25mm PVC intake valve on Handwashing Station"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="req-desc" className="block text-xs font-bold text-charcoal mb-1.5">
              Deficiency Details & Scope of Repair <span className="text-red-600">*</span>
            </label>
            <Textarea
              id="req-desc"
              rows={4}
              placeholder="Describe what is broken, leaking or missing, required tools or parts, and special instructions for the technician..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Technician Assignment */}
          <div className="p-4 bg-ivory rounded-xl border border-charcoal/10 space-y-2">
            <label htmlFor="staff-select" className="block text-xs font-bold text-charcoal flex items-center gap-1.5">
              <User size={14} className="text-forest" />
              <span>Assign Maintenance Technician</span>
            </label>
            <p className="text-[11px] text-charcoal/60">
              Select an available technician to dispatch immediately, or leave unassigned to place in the Open pool.
            </p>
            <select
              id="staff-select"
              value={assignedStaffId}
              onChange={(e) => setAssignedStaffId(e.target.value)}
              className="w-full h-11 px-3 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
            >
              <option value="">-- Leave Unassigned (Open Pool) --</option>
              {staffMembers.map((staff) => (
                <option key={staff.id} value={staff.id}>
                  {staff.name} &bull; {staff.roleTitle} ({staff.assignedZone}) &bull; {staff.activeRequestsCount} active tasks
                </option>
              ))}
            </select>
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-charcoal/8 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              leftIcon={<Wrench size={16} />}
            >
              {assignedStaffId ? 'Dispatch Work Order' : 'Create Open Request'}
            </Button>
          </div>

        </form>

      </div>
    </div>
  );
}
