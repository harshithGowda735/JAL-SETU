import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from './AuthContext';
import { JalsetuWordmark, Button, Input, Card } from '@/components/ui';
import { WaterIllustration } from '@/assets/illustrations';
import { ArrowLeft, ArrowRight, Building, Check, Mail, Lock, User, MapPin } from 'lucide-react';
import type { UserRole } from '@/types';

interface RoleOption {
  key: UserRole;
  title: string;
  badge: string;
  description: string;
  iconBg: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    key: 'org_admin',
    title: 'Organization Administrator',
    badge: 'District / NGO / Govt',
    description: 'Manage multiple schools, oversee district WASH budgets, track compliance benchmarks.',
    iconBg: 'bg-mint/40 text-forest',
  },
  {
    key: 'school_admin',
    title: 'School Administrator',
    badge: 'Headmaster / Principal',
    description: 'Oversee your specific school campus, daily water points, sanitation blocks and maintenance requests.',
    iconBg: 'bg-peach/40 text-charcoal',
  },
  {
    key: 'inspector',
    title: 'Field Inspector / Teacher',
    badge: 'Inspections & Audits',
    description: 'Perform scheduled walk-through audits, report non-functional taps or toilets, record hygiene logs.',
    iconBg: 'bg-butter/40 text-charcoal',
  },
  {
    key: 'maintenance',
    title: 'Maintenance Staff',
    badge: 'Repairs & Technical',
    description: 'Receive repair tickets, order parts, update ticket statuses, verify plumbing and water safety fixes.',
    iconBg: 'bg-mint/30 text-forest',
  },
];

export function SignUpPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('org_admin');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [entityName, setEntityName] = useState('');
  const [district, setDistrict] = useState('');
  const [facilityCountEstimate, setFacilityCountEstimate] = useState('10-50 facilities');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setError(null);
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your work email');
      return;
    }
    if (!entityName.trim()) {
      setError('Please provide the organisation or school name');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      signup({
        name: fullName,
        email,
        role: selectedRole,
        entityName: entityName + (district ? ` (${district})` : ''),
      });
      setLoading(false);
      navigate('/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-between p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Background aesthetics */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-butter/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -left-20 w-80 h-80 bg-mint/25 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between z-10">
        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium text-charcoal/60 hover:text-forest transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
        <Link to="/" className="cursor-pointer">
          <JalsetuWordmark size="sm" />
        </Link>
      </div>

      {/* Main Card */}
      <div className="max-w-3xl w-full mx-auto my-8 z-10">
        <Card className="p-6 sm:p-10 bg-white/95 backdrop-blur-md border border-charcoal/8 shadow-[var(--shadow-card)]">
          
          {/* Progress header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-charcoal/8">
            <div>
              <span className="text-xs font-semibold text-forest uppercase tracking-wider">
                Get Started with JALSETU
              </span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal mt-1">
                {step === 1 ? 'Select Your Platform Role' : 'Organization & Account Details'}
              </h1>
            </div>
            
            {/* Step badge */}
            <div className="flex items-center gap-2">
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step === 1 ? 'bg-forest text-ivory' : 'bg-mint text-forest'
              }`}>
                {step === 2 ? <Check size={14} /> : '1'}
              </span>
              <div className="w-6 h-0.5 bg-charcoal/15" />
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step === 2 ? 'bg-forest text-ivory' : 'bg-charcoal/10 text-charcoal/50'
              }`}>
                2
              </span>
            </div>
          </div>

          {/* Step 1: Role Selection */}
          {step === 1 && (
            <div className="space-y-6">
              <p className="text-sm text-charcoal/70">
                Choose the role that reflects how you or your institution will interact with school water and sanitation facilities:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ROLE_OPTIONS.map((opt) => {
                  const isSelected = selectedRole === opt.key;
                  return (
                    <div
                      key={opt.key}
                      onClick={() => setSelectedRole(opt.key)}
                      className={`p-5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-forest bg-mint/15 shadow-sm'
                          : 'border-charcoal/10 bg-white hover:border-charcoal/25 hover:bg-ivory/50'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${opt.iconBg}`}>
                            {opt.badge}
                          </span>
                          {isSelected && (
                            <span className="w-5 h-5 rounded-full bg-forest text-ivory flex items-center justify-center">
                              <Check size={12} />
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif font-bold text-base text-charcoal">
                          {opt.title}
                        </h3>
                        <p className="text-xs text-charcoal/65 leading-relaxed">
                          {opt.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <Link
                  to="/signin"
                  className="text-xs text-charcoal/60 hover:text-forest font-medium"
                >
                  Already have an account? Sign in
                </Link>
                <Button
                  size="md"
                  onClick={handleNext}
                  rightIcon={<ArrowRight size={16} />}
                >
                  Continue to Details
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Information & Registration */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-2 p-3 bg-mint/20 rounded-lg text-xs text-charcoal/70 border border-forest/15">
                <WaterIllustration size={28} />
                <span>
                  Registering as: <strong className="text-forest capitalize">{selectedRole.replace('_', ' ')}</strong>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="ml-2 text-forest underline cursor-pointer"
                  >
                    Change role
                  </button>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Full Name"
                  placeholder="e.g. Dr. Rajesh Verma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  leftIcon={<User size={16} />}
                  required
                />
                <Input
                  label="Official Work Email"
                  type="email"
                  placeholder="e.g. rajesh@state-education.gov"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail size={16} />}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={selectedRole === 'school_admin' ? 'School Campus Name' : 'Organisation / Trust Name'}
                  placeholder={selectedRole === 'school_admin' ? 'e.g. Govt. Model Sr. Sec. School' : 'e.g. District Education Council'}
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  leftIcon={<Building size={16} />}
                  required
                />
                <Input
                  label="District & State"
                  placeholder="e.g. Mandi, Himachal Pradesh"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  leftIcon={<MapPin size={16} />}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Create Secure Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock size={16} />}
                  hint="At least 8 characters recommended"
                  required
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-charcoal/80">
                    Estimated Facility Count
                  </label>
                  <select
                    value={facilityCountEstimate}
                    onChange={(e) => setFacilityCountEstimate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/80 border border-charcoal/15 rounded-[var(--radius-input)] text-charcoal text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                  >
                    <option value="1-10 facilities">1 – 10 facilities (Single School)</option>
                    <option value="10-50 facilities">10 – 50 facilities (Cluster / Block)</option>
                    <option value="50-200 facilities">50 – 200 facilities (District Zone)</option>
                    <option value="200+ facilities">200+ facilities (State / Large NGO)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-charcoal/8">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setStep(1)}
                  leftIcon={<ArrowLeft size={16} />}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  isLoading={loading}
                  rightIcon={<ArrowRight size={18} />}
                >
                  Complete Registration & Enter
                </Button>
              </div>
            </form>
          )}

        </Card>
      </div>

      {/* Footer info */}
      <div className="text-center text-xs text-charcoal/40 z-10 py-2">
        JALSETU Multi-school Water, Sanitation & Hygiene Platform
      </div>
    </div>
  );
}
