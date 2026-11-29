import React, { useState } from 'react';
import { useFacilities } from './FacilityContext';
import { FACILITY_CATEGORIES } from './types';
import type { FacilityType } from '@/types';
import { Button, Input, Textarea } from '@/components/ui';
import { WaterIllustration } from '@/assets/illustrations';
import { X, Droplets, Hash, MapPin, Plus, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface RegisterFacilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId: string;
  schoolName: string;
  onSuccess?: (facilityName: string) => void;
}

export function RegisterFacilityModal({
  isOpen,
  onClose,
  schoolId,
  schoolName,
  onSuccess,
}: RegisterFacilityModalProps) {
  const { registerFacility, isFacilityCodeUnique } = useFacilities();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [type, setType] = useState<FacilityType>('drinking_water');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!name.trim()) {
      errs.name = 'Facility name is required';
    } else if (name.trim().length < 3) {
      errs.name = 'Facility name must be at least 3 characters';
    }

    if (!code.trim()) {
      errs.code = 'Facility code is required (e.g. FAC-DW-05)';
    } else if (!isFacilityCodeUnique(schoolId, code.trim())) {
      errs.code = `Code "${code.trim().toUpperCase()}" is already assigned to another facility in this school`;
    }

    if (!location.trim()) {
      errs.location = 'Campus location or block is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const res = registerFacility({
        schoolId,
        name,
        code,
        type,
        location,
        description,
      });

      setIsSubmitting(false);

      if (!res.success) {
        setServerError(res.error || 'Failed to register facility');
        return;
      }

      setSuccessMessage(`"${res.facility?.name}" registered with Unknown (Uninspected) status.`);

      setTimeout(() => {
        onSuccess?.(res.facility?.name || name);
        onClose();
        // Reset
        setName('');
        setCode('');
        setLocation('');
        setDescription('');
        setType('drinking_water');
        setSuccessMessage(null);
        setErrors({});
      }, 700);
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-facility-title"
    >
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mint/50 flex items-center justify-center text-forest shrink-0">
              <WaterIllustration size={28} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-forest">
                {schoolName}
              </span>
              <h2 id="register-facility-title" className="text-xl font-serif font-bold text-charcoal">
                Register WASH Facility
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

        {/* Success Banner */}
        {successMessage && (
          <div className="mx-6 mt-4 p-3 bg-mint/30 border border-mint-dark/40 text-forest text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Banner */}
        {serverError && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Facility Name *"
                placeholder="e.g. Primary Wing Drinking Fountain"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                error={errors.name}
                leftIcon={<Droplets size={16} />}
              />
            </div>
            <div>
              <Input
                label="Facility Code *"
                placeholder="FAC-DW-05"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (errors.code) setErrors((prev) => ({ ...prev, code: '' }));
                }}
                error={errors.code}
                leftIcon={<Hash size={16} />}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-charcoal/80">
              Facility Category / Type *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as FacilityType)}
              className="w-full px-4 py-2.5 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
            >
              {FACILITY_CATEGORIES.map((cat) => (
                <option key={cat.type} value={cat.type}>
                  {cat.label} ({cat.shortLabel})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-charcoal/50">
              {FACILITY_CATEGORIES.find((c) => c.type === type)?.description}
            </p>
          </div>

          <Input
            label="Location or Block within School *"
            placeholder="e.g. Block B Ground Floor, Corridor adjacent to Room 14"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
            }}
            error={errors.location}
            leftIcon={<MapPin size={16} />}
          />

          <Textarea
            label="Optional Description & Asset Notes"
            placeholder="e.g. Stainless steel housing with push taps and 50 L/hr filtration system."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            hint="Include any manufacturer notes, asset tags or installation date"
          />

          {/* Mandatory Rule Callout */}
          <div className="p-3 bg-ivory/80 rounded-xl border border-charcoal/8 text-[11px] text-charcoal/70 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-charcoal">
              <AlertCircle size={14} className="text-amber-600 shrink-0" />
              <span>Inspection Policy Note:</span>
            </div>
            <p className="leading-relaxed">
              New facilities are automatically marked as <strong>Unknown (Uninspected)</strong>. A facility does not attain Functional status until an authorized teacher or inspector executes a certified checklist audit.
            </p>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-charcoal/8 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="md"
              isLoading={isSubmitting}
              leftIcon={<Plus size={16} />}
            >
              Register Facility
            </Button>
          </div>

        </form>

      </div>
    </div>
  );
}
