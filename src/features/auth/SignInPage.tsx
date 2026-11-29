import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth, DEMO_PERSONAS } from './AuthContext';
import { JalsetuWordmark, Button, Input, Card, Badge } from '@/components/ui';
import { SchoolIllustration, WaterIllustration } from '@/assets/illustrations';
import { ArrowLeft, ArrowRight, Lock, Mail, Shield, CheckCircle2, UserCheck } from 'lucide-react';
import type { UserRole } from '@/types';

export function SignInPage() {
  const navigate = useNavigate();
  const { loginAs, loginWithCredentials } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('org_admin');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please provide your work email address');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      loginWithCredentials(email, selectedRole);
      setLoading(false);
      navigate('/dashboard');
    }, 450);
  };

  const handleInstantPersonaLogin = (roleKey: UserRole) => {
    loginAs(roleKey);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-between p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Subtle organic background blobs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-mint/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-[28rem] h-[28rem] bg-peach/25 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between z-10">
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

      {/* Main Content Area */}
      <div className="max-w-5xl w-full mx-auto my-8 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form & Persona Switcher */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6 sm:p-8 bg-white/90 backdrop-blur-md border border-charcoal/8 shadow-[var(--shadow-card)]">
              <div className="mb-6 space-y-1">
                <span className="text-xs font-semibold text-forest uppercase tracking-wider">
                  Platform Access
                </span>
                <h1 className="text-3xl font-serif font-bold text-charcoal">
                  Sign in to JALSETU
                </h1>
                <p className="text-sm text-charcoal/60">
                  Select your role persona for instant evaluation, or log in with credentials.
                </p>
              </div>

              {/* 1-Click Instant Persona Switcher */}
              <div className="mb-7 bg-ivory/60 rounded-xl p-4 border border-charcoal/6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <UserCheck size={16} className="text-forest" />
                    <span className="text-xs font-bold uppercase tracking-wider text-forest">
                      1-Click Evaluation Personas
                    </span>
                  </div>
                  <span className="text-xs text-charcoal/45">Click to switch & enter</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(Object.keys(DEMO_PERSONAS) as UserRole[]).map((roleKey) => {
                    const persona = DEMO_PERSONAS[roleKey];
                    const isSelected = selectedRole === roleKey;
                    return (
                      <button
                        key={roleKey}
                        type="button"
                        onClick={() => handleInstantPersonaLogin(roleKey)}
                        className={`text-left p-3 rounded-lg border transition-all text-xs flex flex-col justify-between gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-mint/40 border-forest/30 shadow-xs'
                            : 'bg-white hover:bg-mint/15 border-charcoal/10 hover:border-forest/20'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-semibold text-charcoal">{persona.name}</span>
                          <Badge
                            size="sm"
                            color={
                              roleKey === 'org_admin'
                                ? 'forest'
                                : roleKey === 'school_admin'
                                ? 'peach'
                                : roleKey === 'inspector'
                                ? 'butter'
                                : 'mint'
                            }
                          >
                            {roleKey.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-charcoal/60 text-[11px] truncate">
                          {persona.roleTitle}
                        </p>
                        <span className="text-[10px] text-forest font-medium flex items-center gap-1 mt-0.5">
                          Instant access <ArrowRight size={10} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-charcoal/10"></div>
                <span className="flex-shrink mx-3 text-xs text-charcoal/40 uppercase tracking-widest font-medium">
                  or sign in with credentials
                </span>
                <div className="flex-grow border-t border-charcoal/10"></div>
              </div>

              {/* Credential Form */}
              <form onSubmit={handleSubmit} className="space-y-4 mt-3">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                    <Shield size={14} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Input
                  label="Work Email"
                  type="email"
                  placeholder="name@school-wash.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail size={16} />}
                />

                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock size={16} />}
                  hint="Demo placeholder: any password is accepted for testing"
                />

                <div>
                  <label className="text-sm font-medium text-charcoal/80 block mb-1.5">
                    Sign in as role:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { key: 'org_admin', label: 'Org Admin' },
                      { key: 'school_admin', label: 'School Admin' },
                      { key: 'inspector', label: 'Inspector' },
                      { key: 'maintenance', label: 'Maintenance' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setSelectedRole(item.key as UserRole)}
                        className={`py-2 px-2.5 rounded-lg text-xs font-medium border text-center transition-all cursor-pointer ${
                          selectedRole === item.key
                            ? 'bg-forest text-ivory border-forest shadow-xs'
                            : 'bg-white text-charcoal/70 border-charcoal/15 hover:border-charcoal/30'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full mt-2"
                  isLoading={loading}
                  rightIcon={<ArrowRight size={18} />}
                >
                  Enter Platform
                </Button>
              </form>

              <div className="mt-6 text-center text-xs text-charcoal/60">
                Don't have a registered organisation?{' '}
                <Link
                  to="/get-started"
                  className="font-semibold text-forest hover:underline cursor-pointer"
                >
                  Register here
                </Link>
              </div>
            </Card>
          </div>

          {/* Right Column: Visual Storytelling & Role Guidance */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-forest text-ivory rounded-2xl p-6 sm:p-7 shadow-[var(--shadow-card)] relative overflow-hidden">
              <div className="absolute -bottom-8 -right-8 opacity-20 pointer-events-none">
                <SchoolIllustration size={180} />
              </div>
              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 text-ivory text-xs font-medium rounded-full">
                  <WaterIllustration size={18} />
                  <span>Role-Adaptive Architecture</span>
                </div>
                <h3 className="text-xl font-serif font-bold text-ivory">
                  Tailored to each team member's responsibilities
                </h3>
                <p className="text-xs text-ivory/80 leading-relaxed">
                  JALSETU adjusts its navigation, controls, and workflows based on your assigned position:
                </p>

                <ul className="space-y-3 pt-1 text-xs">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-butter shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ivory">Org Admin:</strong> High-level district metrics, school directories, multi-facility oversight.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-butter shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ivory">School Admin:</strong> Campus sanitation assets, rapid issue approval, student WASH health.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-butter shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ivory">Inspector:</strong> Simple mobile-friendly verification checklists and photo/observation logs.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-butter shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ivory">Maintenance:</strong> Real-time repair ticketing, parts requirements, repair sign-offs.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <Card className="p-5 border-charcoal/8 bg-white/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-mint/50 flex items-center justify-center shrink-0 text-forest">
                  <Shield size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-charcoal">Demo Sandbox Mode</h4>
                  <p className="text-xs text-charcoal/60 mt-0.5">
                    Frontend Phase 1-3 uses client-side state. No cloud backend credentials are required.
                  </p>
                </div>
              </div>
            </Card>
          </div>

        </div>
      </div>

      {/* Footer note */}
      <div className="text-center text-xs text-charcoal/40 z-10 py-2">
        JALSETU &bull; School Water, Sanitation & Hygiene Platform &bull; Phase 3 Frontend
      </div>
    </div>
  );
}
