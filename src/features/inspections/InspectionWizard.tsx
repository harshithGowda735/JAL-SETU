import React, { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from './InspectionContext';
import { CATEGORY_CHECKLISTS, evaluateChecklistOutcome } from './checklists';
import type { ChecklistResponse, PhotoAttachment } from './types';
import { Button, Card, StatusBadge, Badge, Textarea } from '@/components/ui';
import {
  WaterIllustration,
  HandwashIllustration,
  SanitationIllustration,
} from '@/assets/illustrations';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Camera,
  Trash2,
  Building,
  Droplets,
  MapPin,
  Info,
  RotateCcw,
} from 'lucide-react';

interface InspectionWizardProps {
  initialSchoolId?: string;
  initialFacilityId?: string;
  onComplete?: (inspectionId: string) => void;
  onCancel?: () => void;
}

type WizardStep = 'select_asset' | 'checklist' | 'evidence' | 'review' | 'confirmation';

export function InspectionWizard({
  initialSchoolId,
  initialFacilityId,
  onComplete,
  onCancel,
}: InspectionWizardProps) {
  const { user, role } = useAuth();
  const { schools } = useSchools();
  const { facilities, selectedSchoolId: contextSchoolId } = useFacilities();
  const { submitInspection } = useInspections();

  // Step state
  const [currentStep, setCurrentStep] = useState<WizardStep>(
    initialFacilityId ? 'checklist' : 'select_asset'
  );

  // Asset selection
  const [schoolId, setSchoolId] = useState<string>(
    initialSchoolId || contextSchoolId || schools[0]?.id || 'sch-mnd-01'
  );
  const [facilityId, setFacilityId] = useState<string>(initialFacilityId || '');

  // Active facility object
  const selectedFacility = useMemo(() => {
    return facilities.find((f) => f.id === facilityId);
  }, [facilities, facilityId]);

  // Facilities available for selected school
  const schoolFacilities = useMemo(() => {
    return facilities.filter((f) => f.schoolId === schoolId);
  }, [facilities, schoolId]);

  // Checklist responses state: questionId -> response
  const [responses, setResponses] = useState<Record<string, ChecklistResponse>>({});
  const [checklistError, setChecklistError] = useState<string | null>(null);

  // Observations & photos
  const [observations, setObservations] = useState('');
  const [photos, setPhotos] = useState<PhotoAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInspectionId, setSubmittedInspectionId] = useState<string | null>(null);

  // Questions for the selected facility's category
  const questions = useMemo(() => {
    if (!selectedFacility) return [];
    return CATEGORY_CHECKLISTS[selectedFacility.type] || CATEGORY_CHECKLISTS.drinking_water;
  }, [selectedFacility]);

  // Computed preview of outcome
  const computedOutcome = useMemo(() => {
    if (!selectedFacility) return null;
    return evaluateChecklistOutcome(selectedFacility.type, responses);
  }, [selectedFacility, responses]);

  // Helper to handle response selection
  const handleResponseChange = (questionId: string, val: ChecklistResponse) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: val,
    }));
    if (checklistError) setChecklistError(null);
  };

  // Photo upload handling (frontend data URL)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const file = files[0];
    const reader = new FileReader();

    reader.onload = () => {
      const newPhoto: PhotoAttachment = {
        id: `photo-${Date.now()}`,
        name: file.name,
        url: reader.result as string,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setPhotos((prev) => [...prev, newPhoto]);
      setIsUploading(false);
    };

    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  // Navigation validations
  const validateChecklist = () => {
    if (!selectedFacility) return false;
    const unanswered = questions.filter((q) => !responses[q.id]);
    if (unanswered.length > 0) {
      setChecklistError(
        `Please provide a response for all checklist items (${unanswered.length} remaining).`
      );
      return false;
    }
    setChecklistError(null);
    return true;
  };

  const handleSubmit = () => {
    if (!selectedFacility || !user) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const res = submitInspection({
        schoolId,
        facilityId: selectedFacility.id,
        inspectorId: user.id,
        inspectorName: user.name,
        inspectorRole: role,
        responses,
        observations,
        photos,
      });

      setIsSubmitting(false);

      if (res.success && res.record) {
        setSubmittedInspectionId(res.record.id);
        setCurrentStep('confirmation');
        onComplete?.(res.record.id);
      }
    }, 450);
  };

  const resetForm = () => {
    setResponses({});
    setObservations('');
    setPhotos([]);
    setFacilityId('');
    setCurrentStep('select_asset');
    setSubmittedInspectionId(null);
  };

  const getIllustration = (type?: string) => {
    switch (type) {
      case 'drinking_water':
        return <WaterIllustration size={32} />;
      case 'handwashing':
        return <HandwashIllustration size={32} />;
      case 'toilet':
        return <SanitationIllustration size={32} />;
      default:
        return <WaterIllustration size={32} />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      
      {/* ─── Top Progress Stepper ─── */}
      {currentStep !== 'confirmation' && (
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-charcoal/8 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-forest">
                Field Inspection Audit
              </span>
              <p className="text-sm font-serif font-bold text-charcoal">
                {currentStep === 'select_asset' && 'Step 1: Select Facility Asset'}
                {currentStep === 'checklist' && 'Step 2: Category Inspection Checklist'}
                {currentStep === 'evidence' && 'Step 3: Observations & Photographic Evidence'}
                {currentStep === 'review' && 'Step 4: Audit Verification & Submit'}
              </p>
            </div>
            
            {onCancel && (
              <Button size="sm" variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>

          {/* Stepper bar */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'select_asset', label: '1. Asset' },
              { id: 'checklist', label: '2. Checklist' },
              { id: 'evidence', label: '3. Evidence' },
              { id: 'review', label: '4. Review' },
            ].map((s, idx) => {
              const stepIndex = ['select_asset', 'checklist', 'evidence', 'review'].indexOf(
                currentStep
              );
              const isPast = idx < stepIndex;
              const isCurrent = idx === stepIndex;

              return (
                <div key={s.id} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isPast
                        ? 'bg-forest'
                        : isCurrent
                        ? 'bg-mint-dark'
                        : 'bg-charcoal/10'
                    }`}
                  />
                  <span className={`text-[10px] hidden sm:block ${
                    isCurrent ? 'font-bold text-forest' : 'text-charcoal/40'
                  }`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          STEP 1: SELECT ASSET
         ════════════════════════════════════════════ */}
      {currentStep === 'select_asset' && (
        <Card className="p-6 sm:p-8 bg-white/95 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-serif font-bold text-charcoal">
              Choose School & Facility to Inspect
            </h2>
            <p className="text-xs text-charcoal/60">
              Select the school campus and the specific registered water or sanitation station you are inspecting.
            </p>
          </div>

          {/* School Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-charcoal/80 flex items-center gap-1.5">
              <Building size={14} className="text-forest" />
              <span>School Campus</span>
            </label>
            <select
              value={schoolId}
              onChange={(e) => {
                setSchoolId(e.target.value);
                setFacilityId('');
              }}
              className="w-full px-4 py-2.5 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.district} District)
                </option>
              ))}
            </select>
          </div>

          {/* Facility List for this school */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-charcoal/80 flex items-center gap-1.5">
                <Droplets size={14} className="text-forest" />
                <span>Select Facility ({schoolFacilities.length} registered)</span>
              </label>
            </div>

            {schoolFacilities.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto p-1">
                {schoolFacilities.map((f) => {
                  const isSelected = facilityId === f.id;
                  return (
                    <div
                      key={f.id}
                      onClick={() => setFacilityId(f.id)}
                      className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                        isSelected
                          ? 'border-forest bg-mint/20 shadow-xs'
                          : 'border-charcoal/10 bg-white hover:border-charcoal/25 hover:bg-ivory/50'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-mint/40 flex items-center justify-center shrink-0">
                        {getIllustration(f.type)}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-charcoal/7 text-charcoal">
                            {f.code}
                          </span>
                          <StatusBadge status={f.status} size="sm" />
                        </div>
                        <p className="font-semibold text-xs text-charcoal leading-tight truncate">
                          {f.name}
                        </p>
                        <p className="text-[11px] text-charcoal/50 truncate flex items-center gap-1">
                          <MapPin size={10} className="shrink-0 text-forest" />
                          <span>{f.location}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-charcoal/50 bg-ivory/60 rounded-xl border border-charcoal/10">
                No facilities registered for this school yet. Register a facility first in the Facility Inventory.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-charcoal/8 flex justify-end">
            <Button
              size="md"
              disabled={!facilityId}
              rightIcon={<ArrowRight size={16} />}
              onClick={() => setCurrentStep('checklist')}
            >
              Begin Checklist Audit
            </Button>
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════
          STEP 2: CATEGORY CHECKLIST
         ════════════════════════════════════════════ */}
      {currentStep === 'checklist' && selectedFacility && (
        <Card className="p-6 sm:p-8 bg-white/95 space-y-6">
          
          {/* Header identifying the asset */}
          <div className="p-3.5 bg-ivory rounded-xl border border-charcoal/8 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-mint/50 flex items-center justify-center text-forest shrink-0">
                {getIllustration(selectedFacility.type)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold text-charcoal">
                    {selectedFacility.code}
                  </span>
                  <Badge size="sm" color="forest" className="capitalize">
                    {selectedFacility.type.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-sm font-bold text-charcoal">{selectedFacility.name}</p>
              </div>
            </div>
            <span className="text-xs text-charcoal/50 font-medium">
              Location: {selectedFacility.location}
            </span>
          </div>

          {/* Error notice if incomplete */}
          {checklistError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2">
              <AlertTriangle size={15} className="shrink-0" />
              <span>{checklistError}</span>
            </div>
          )}

          {/* Checklist Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider">
                Inspection Criteria ({questions.length} Items)
              </h3>
              <span className="text-[11px] text-charcoal/45">
                Answer all applicable items
              </span>
            </div>

            {questions.map((q, idx) => {
              const currentVal = responses[q.id];

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border transition-all space-y-3 ${
                    currentVal
                      ? 'border-charcoal/15 bg-white'
                      : 'border-charcoal/10 bg-ivory/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-forest">#{idx + 1}</span>
                        {q.isCritical && (
                          <Badge size="sm" color="red">
                            Critical Check
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-charcoal">{q.text}</p>
                      {q.guidance && (
                        <p className="text-xs text-charcoal/50 italic leading-relaxed">
                          {q.guidance}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Touch-Friendly Response Buttons */}
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {[
                      { val: 'yes', label: 'Yes' },
                      { val: 'no', label: 'No' },
                      { val: 'na', label: 'N/A', disabled: !q.allowNA },
                      { val: 'unknown', label: 'Unknown' },
                    ].map((opt) => {
                      const isSelected = currentVal === opt.val;
                      const isDisabled = opt.disabled;

                      return (
                        <button
                          key={opt.val}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => handleResponseChange(q.id, opt.val as ChecklistResponse)}
                          className={`py-2.5 px-2 rounded-lg text-xs font-semibold border text-center transition-all cursor-pointer ${
                            isDisabled
                              ? 'opacity-30 cursor-not-allowed bg-charcoal/5 text-charcoal/30 border-charcoal/10'
                              : isSelected
                              ? opt.val === 'yes'
                                ? 'bg-forest text-ivory border-forest shadow-xs'
                                : opt.val === 'no'
                                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                                : opt.val === 'na'
                                ? 'bg-charcoal/20 text-charcoal border-charcoal/30'
                                : 'bg-charcoal text-ivory border-charcoal'
                              : 'bg-white hover:bg-mint/15 text-charcoal/70 border-charcoal/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-charcoal/8 flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={<ArrowLeft size={16} />}
              onClick={() => setCurrentStep('select_asset')}
            >
              Change Asset
            </Button>
            <Button
              type="button"
              size="md"
              rightIcon={<ArrowRight size={16} />}
              onClick={() => {
                if (validateChecklist()) {
                  setCurrentStep('evidence');
                }
              }}
            >
              Continue to Evidence
            </Button>
          </div>

        </Card>
      )}

      {/* ════════════════════════════════════════════
          STEP 3: OBSERVATIONS & PHOTO ATTACHMENTS
         ════════════════════════════════════════════ */}
      {currentStep === 'evidence' && selectedFacility && (
        <Card className="p-6 sm:p-8 bg-white/95 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-serif font-bold text-charcoal">
              Observations & Photographic Evidence
            </h2>
            <p className="text-xs text-charcoal/60">
              Record physical observations, water flow rate notes, or attach ground photos taken during the walk-through.
            </p>
          </div>

          <Textarea
            label="Field Observations & Notes (Optional)"
            placeholder="e.g. Faucet flow rate measured at normal pressure. Minor mineral scaling on nozzle tip. Water clear with no noticeable odor or discoloration."
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            hint="Notes will be permanently attached to the inspection audit log."
          />

          {/* Photo Attachments */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-charcoal/80 flex items-center gap-1.5">
                <Camera size={15} className="text-forest" />
                <span>Photographs ({photos.length} attached)</span>
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-mint/40 text-forest text-xs font-semibold rounded-lg hover:bg-mint-dark/50 cursor-pointer transition-colors">
                <Camera size={14} />
                <span>{isUploading ? 'Attaching…' : 'Attach Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                  disabled={isUploading}
                />
              </label>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p) => (
                  <div
                    key={p.id}
                    className="relative group rounded-xl overflow-hidden border border-charcoal/10 bg-ivory aspect-4/3 flex flex-col justify-end"
                  >
                    <img
                      src={p.url}
                      alt={p.name}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="relative z-10 p-2 bg-gradient-to-t from-charcoal/80 via-charcoal/40 to-transparent text-white flex items-center justify-between">
                      <span className="text-[10px] truncate max-w-[100px]">{p.name}</span>
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        className="p-1 rounded bg-red-600/80 hover:bg-red-700 text-white cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center border-2 border-dashed border-charcoal/15 rounded-xl bg-ivory/40 text-xs text-charcoal/50 space-y-1">
                <Camera size={24} className="mx-auto text-charcoal/30 mb-1" />
                <p>No photos attached yet (optional).</p>
                <p className="text-[11px] text-charcoal/40">
                  You can capture or upload condition photos directly from mobile camera.
                </p>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-charcoal/8 flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={<ArrowLeft size={16} />}
              onClick={() => setCurrentStep('checklist')}
            >
              Back to Checklist
            </Button>
            <Button
              type="button"
              size="md"
              rightIcon={<ArrowRight size={16} />}
              onClick={() => setCurrentStep('review')}
            >
              Review Inspection
            </Button>
          </div>

        </Card>
      )}

      {/* ════════════════════════════════════════════
          STEP 4: REVIEW & SUBMISSION
         ════════════════════════════════════════════ */}
      {currentStep === 'review' && selectedFacility && computedOutcome && (
        <Card className="p-6 sm:p-8 bg-white/95 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-forest">
              Final Verification
            </span>
            <h2 className="text-xl font-serif font-bold text-charcoal">
              Review Inspection Summary
            </h2>
            <p className="text-xs text-charcoal/60">
              Confirm your responses and the calculated operational status before saving.
            </p>
          </div>

          {/* Calculated Outcome Banner */}
          <div className={`p-4 rounded-xl border space-y-2 ${
            computedOutcome.outcome === 'functional'
              ? 'bg-mint/30 border-forest/30'
              : computedOutcome.outcome === 'needs_repair'
              ? 'bg-amber-50 border-amber-300'
              : computedOutcome.outcome === 'non_functional'
              ? 'bg-red-50 border-red-300'
              : 'bg-ivory border-charcoal/20'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal/60">
                Calculated Outcome
              </span>
              <StatusBadge status={computedOutcome.outcome} size="md" />
            </div>
            <p className="text-xs font-semibold text-charcoal">
              {computedOutcome.reason}
            </p>
            <p className="text-[11px] text-charcoal/55 italic">
              Status mapping follows conservative criteria: Critical failures produce Non-functional; minor issues produce Needs Repair; unverified items remain Unknown.
            </p>
          </div>

          {/* Facility & Inspector Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-ivory/70 border border-charcoal/8 space-y-1">
              <p className="text-charcoal/50 font-medium">Facility Inspected</p>
              <p className="font-bold text-charcoal text-sm">{selectedFacility.name}</p>
              <p className="text-[11px] text-charcoal/60">
                Code: {selectedFacility.code} &bull; {selectedFacility.location}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-ivory/70 border border-charcoal/8 space-y-1">
              <p className="text-charcoal/50 font-medium">Inspector & Date</p>
              <p className="font-bold text-charcoal text-sm">{user?.name || 'Inspector'}</p>
              <p className="text-[11px] text-charcoal/60">
                Role: {role.replace('_', ' ')} &bull; {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Responses Breakdown */}
          <div className="space-y-2">
            <h3 className="text-xs font-serif font-bold text-charcoal uppercase tracking-wider">
              Checklist Responses
            </h3>
            <div className="divide-y divide-charcoal/8 border border-charcoal/8 rounded-xl overflow-hidden bg-white text-xs">
              {questions.map((q) => {
                const ans = responses[q.id];
                return (
                  <div key={q.id} className="p-3 flex items-center justify-between gap-3">
                    <span className="text-charcoal/80 font-medium">{q.text}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                      ans === 'yes'
                        ? 'bg-mint text-forest'
                        : ans === 'no'
                        ? 'bg-red-100 text-red-800'
                        : ans === 'na'
                        ? 'bg-charcoal/10 text-charcoal/70'
                        : 'bg-charcoal/20 text-charcoal'
                    }`}>
                      {ans}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Observations Preview */}
          {observations && (
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-charcoal">Observations:</p>
              <p className="p-3 rounded-xl bg-ivory/50 border border-charcoal/8 text-charcoal/70 italic">
                "{observations}"
              </p>
            </div>
          )}

          {/* Potability Standards Notice */}
          <div className="p-3 bg-mint/20 border border-forest/15 rounded-xl text-[11px] text-charcoal/65 flex items-start gap-2">
            <Info size={15} className="text-forest shrink-0 mt-0.5" />
            <span>
              <strong>Regulatory Notice:</strong> Field inspection records operational status only. It does not certify drinking water chemical or bacteriological safety.
            </span>
          </div>

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-charcoal/8 flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={<ArrowLeft size={16} />}
              onClick={() => setCurrentStep('evidence')}
              disabled={isSubmitting}
            >
              Back to Evidence
            </Button>
            <Button
              type="button"
              size="lg"
              isLoading={isSubmitting}
              leftIcon={<CheckCircle2 size={18} />}
              onClick={handleSubmit}
            >
              Submit & Record Inspection
            </Button>
          </div>

        </Card>
      )}

      {/* ════════════════════════════════════════════
          STEP 5: CONFIRMATION
         ════════════════════════════════════════════ */}
      {currentStep === 'confirmation' && selectedFacility && computedOutcome && (
        <Card className="p-8 sm:p-12 bg-white/95 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-mint/50 text-forest flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-forest font-mono">
              Audit ID: {submittedInspectionId}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
              Inspection Recorded Successfully!
            </h2>
            <p className="text-xs sm:text-sm text-charcoal/65 leading-relaxed">
              The operational audit for <strong>{selectedFacility.name}</strong> ({selectedFacility.code}) has been saved.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 p-3 bg-ivory rounded-xl border border-charcoal/10 text-xs">
            <span className="text-charcoal/60">Updated Facility Status:</span>
            <StatusBadge status={computedOutcome.outcome} size="md" />
          </div>

          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Button
              size="md"
              leftIcon={<RotateCcw size={16} />}
              onClick={resetForm}
            >
              Inspect Another Facility
            </Button>
            {onCancel && (
              <Button
                size="md"
                variant="outline"
                onClick={onCancel}
              >
                View Audit History
              </Button>
            )}
          </div>
        </Card>
      )}

    </div>
  );
}
