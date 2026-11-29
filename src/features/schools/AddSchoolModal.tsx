import React, { useState } from 'react';
import { useSchools } from './SchoolContext';
import { Button, Input } from '@/components/ui';
import { SchoolIllustration } from '@/assets/illustrations';
import { X, Building2, Hash, MapPin, User, Mail, Plus, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AddSchoolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (schoolName: string) => void;
}

export function AddSchoolModal({ isOpen, onClose, onSuccess }: AddSchoolModalProps) {
  const { addSchool, districts } = useSchools();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [district, setDistrict] = useState(districts[0] || 'Mandi');
  const [customDistrict, setCustomDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [facilityCount, setFacilityCount] = useState<number>(10);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!name.trim()) {
      errs.name = 'School name is required';
    } else if (name.trim().length < 3) {
      errs.name = 'School name must be at least 3 characters';
    }

    if (!code.trim()) {
      errs.code = 'School code is required (e.g. SCH-MND-042)';
    }

    const finalDistrict = district === 'OTHER' ? customDistrict.trim() : district;
    if (!finalDistrict) {
      errs.district = 'Please specify a district';
    }

    if (!address.trim()) {
      errs.address = 'Campus physical address is required';
    }

    if (!contactPerson.trim()) {
      errs.contactPerson = "Contact person's name is required";
    }

    if (!contactEmail.trim()) {
      errs.contactEmail = 'Contact email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactEmail.trim())) {
        errs.contactEmail = 'Please enter a valid official email address';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const finalDistrict = district === 'OTHER' ? customDistrict.trim() : district;

    setTimeout(() => {
      const created = addSchool({
        name,
        code,
        district: finalDistrict,
        address,
        contactPerson,
        contactEmail,
        facilityCount,
      });

      setIsSubmitting(false);
      setSuccessMessage(`"${created.name}" successfully registered!`);

      setTimeout(() => {
        onSuccess?.(created.name);
        onClose();
        // Reset form
        setName('');
        setCode('');
        setAddress('');
        setContactPerson('');
        setContactEmail('');
        setSuccessMessage(null);
      }, 700);
    }, 400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-school-modal-title"
    >
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mint/50 flex items-center justify-center text-forest shrink-0">
              <SchoolIllustration size={28} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-forest">
                Organization Registration
              </span>
              <h2 id="add-school-modal-title" className="text-xl font-serif font-bold text-charcoal">
                Register New School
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
          <div className="mx-6 mt-4 p-3.5 bg-mint/30 border border-mint-dark/40 text-forest text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="School Name *"
                placeholder="e.g. Govt. Senior Secondary School, Pandoh"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                error={errors.name}
                leftIcon={<Building2 size={16} />}
              />
            </div>
            <div>
              <Input
                label="School Code *"
                placeholder="SCH-HP-108"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-charcoal/80">
                District / Region *
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d} District
                  </option>
                ))}
                <option value="OTHER">+ Add Other District...</option>
              </select>
              {errors.district && (
                <p className="text-xs text-red-600">{errors.district}</p>
              )}
            </div>

            {district === 'OTHER' ? (
              <Input
                label="Specify District Name *"
                placeholder="Enter district name"
                value={customDistrict}
                onChange={(e) => setCustomDistrict(e.target.value)}
                error={errors.district}
                leftIcon={<MapPin size={16} />}
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal/80">
                  Initial Facility Count
                </label>
                <select
                  value={facilityCount}
                  onChange={(e) => setFacilityCount(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-white border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                >
                  <option value={6}>6 Facilities (Primary)</option>
                  <option value={10}>10 Facilities (Middle/High)</option>
                  <option value={14}>14 Facilities (Sr. Secondary)</option>
                  <option value={18}>18 Facilities (Large Campus)</option>
                </select>
              </div>
            )}
          </div>

          <Input
            label="Campus Physical Address *"
            placeholder="e.g. Near Bus Stand, National Highway 21, Pandoh, Mandi 175124"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
            }}
            error={errors.address}
            leftIcon={<MapPin size={16} />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Contact Person / Headmaster *"
              placeholder="e.g. Ramesh Sharma"
              value={contactPerson}
              onChange={(e) => {
                setContactPerson(e.target.value);
                if (errors.contactPerson) setErrors((prev) => ({ ...prev, contactPerson: '' }));
              }}
              error={errors.contactPerson}
              leftIcon={<User size={16} />}
            />
            <Input
              label="Official Contact Email *"
              type="email"
              placeholder="e.g. principal@pandohschool.edu"
              value={contactEmail}
              onChange={(e) => {
                setContactEmail(e.target.value);
                if (errors.contactEmail) setErrors((prev) => ({ ...prev, contactEmail: '' }));
              }}
              error={errors.contactEmail}
              leftIcon={<Mail size={16} />}
            />
          </div>

          <div className="p-3 bg-ivory/60 rounded-xl border border-charcoal/8 text-[11px] text-charcoal/65 flex items-start gap-2">
            <AlertCircle size={14} className="text-forest shrink-0 mt-0.5" />
            <span>
              <strong>Note:</strong> JALSETU monitors water, sanitation, and hygiene facilities. We do not store or collect student personal data.
            </span>
          </div>

          {/* Form Actions */}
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
              Register School
            </Button>
          </div>

        </form>

      </div>
    </div>
  );
}
