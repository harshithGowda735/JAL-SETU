import type { SchoolRecord } from './types';
import { Button, Card, StatusBadge, Badge } from '@/components/ui';
import { SchoolIllustration, WaterIllustration, HandwashIllustration } from '@/assets/illustrations';
import { X, MapPin, Mail, User, ShieldCheck } from 'lucide-react';

interface SchoolDetailModalProps {
  school: SchoolRecord | null;
  onClose: () => void;
}

export function SchoolDetailModal({ school, onClose }: SchoolDetailModalProps) {
  if (!school) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="school-detail-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-[var(--shadow-dropdown)] border border-charcoal/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 bg-ivory border-b border-charcoal/8">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-mint/50 flex items-center justify-center text-forest shrink-0">
              <SchoolIllustration size={36} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-charcoal/10 text-charcoal">
                  {school.code}
                </span>
                <StatusBadge status={school.status} size="sm" />
                <Badge size="sm" color="forest">{school.district} District</Badge>
              </div>
              <h2 id="school-detail-title" className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                {school.name}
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

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-3 bg-ivory/50 border-charcoal/6 text-center">
              <p className="text-[11px] text-charcoal/50 font-medium">Registered Facilities</p>
              <p className="text-xl font-serif font-bold text-charcoal mt-0.5">{school.facilityCount}</p>
              <p className="text-[10px] text-forest font-semibold">{school.functionalFacilityCount} functional</p>
            </Card>

            <Card className="p-3 bg-ivory/50 border-charcoal/6 text-center">
              <p className="text-[11px] text-charcoal/50 font-medium">Functional Rate</p>
              <p className="text-xl font-serif font-bold text-charcoal mt-0.5">
                {Math.round((school.functionalFacilityCount / school.facilityCount) * 100)}%
              </p>
              <p className="text-[10px] text-charcoal/45">Target &ge; 90%</p>
            </Card>

            <Card className="p-3 bg-ivory/50 border-charcoal/6 text-center">
              <p className="text-[11px] text-charcoal/50 font-medium">Open Tickets</p>
              <p className={`text-xl font-serif font-bold mt-0.5 ${school.openTicketsCount > 0 ? 'text-amber-600' : 'text-forest'}`}>
                {school.openTicketsCount}
              </p>
              <p className="text-[10px] text-charcoal/45">
                {school.openTicketsCount > 0 ? 'Repair in queue' : 'All clear'}
              </p>
            </Card>

            <Card className="p-3 bg-ivory/50 border-charcoal/6 text-center">
              <p className="text-[11px] text-charcoal/50 font-medium">Last Inspection</p>
              <p className="text-xs font-semibold text-charcoal mt-1.5">{school.lastInspectionDate}</p>
              <p className="text-[10px] text-forest font-medium">Audit verified</p>
            </Card>
          </div>

          {/* Campus Details */}
          <div className="space-y-3">
            <h3 className="text-sm font-serif font-bold text-charcoal uppercase tracking-wider">
              Campus Location & Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-charcoal/3 border border-charcoal/6 flex items-start gap-2.5">
                <MapPin size={16} className="text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-charcoal">Campus Address</p>
                  <p className="text-charcoal/65 mt-0.5 leading-relaxed">{school.address}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-charcoal/3 border border-charcoal/6 space-y-2">
                <div className="flex items-center gap-2">
                  <User size={15} className="text-forest shrink-0" />
                  <span className="text-charcoal/65">
                    Contact: <strong className="text-charcoal">{school.contactPerson}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={15} className="text-forest shrink-0" />
                  <span className="text-charcoal/65 truncate">
                    Email: <span className="text-charcoal font-medium">{school.contactEmail}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Facilities Overview Mock Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-serif font-bold text-charcoal uppercase tracking-wider">
                Monitored WASH Facilities
              </h3>
              <span className="text-xs text-charcoal/45">Simulated Inventory</span>
            </div>

            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-mint/15 border border-forest/15 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <WaterIllustration size={24} />
                  <div>
                    <p className="font-semibold text-charcoal">Main Drinking Water RO Unit (Primary Block)</p>
                    <p className="text-[11px] text-charcoal/50">Flow rate: 45 L/min &bull; Last serviced 12 days ago</p>
                  </div>
                </div>
                <StatusBadge status="functional" size="sm" />
              </div>

              <div className="p-3 rounded-xl bg-ivory/80 border border-charcoal/8 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <HandwashIllustration size={24} />
                  <div>
                    <p className="font-semibold text-charcoal">Junior School Handwashing Basin Row</p>
                    <p className="text-[11px] text-charcoal/50">8 functional taps &bull; Soap dispensers replenished</p>
                  </div>
                </div>
                <StatusBadge status={school.status === 'functional' ? 'functional' : 'needs_repair'} size="sm" />
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-mint/20 border border-forest/10 rounded-xl text-xs text-charcoal/70 flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-forest shrink-0" />
            <span>
              Detailed individual facility management, checklists and repair ticket assignment will be unlocked in Phase 4.2.
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-ivory/60 border-t border-charcoal/8 flex items-center justify-end">
          <Button size="md" variant="primary" onClick={onClose}>
            Close Overview
          </Button>
        </div>

      </div>
    </div>
  );
}
