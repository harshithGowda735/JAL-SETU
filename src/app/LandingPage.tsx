/**
 * JALSETU — Public Landing Page
 *
 * A polished, editorial-style introduction to the platform.
 * Uses existing foundation components and illustrations.
 * All statistics are real and attributed. No invented results.
 */

import { useNavigate } from 'react-router';
import { Button, Card } from '@/components/ui';
import {
  WaterIllustration,
  SchoolIllustration,
  HandwashIllustration,
  SanitationIllustration,
  MaintenanceIllustration,
} from '@/assets/illustrations';
import { PublicNav } from '@/components/layout/PublicNav';
import { Footer } from '@/components/layout/Footer';
import {
  ArrowRight,
  ClipboardCheck,
  AlertTriangle,
  Wrench,
  ShieldCheck,
  Building2,
  GraduationCap,
  Search,
  HardHat,
  TrendingUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNav />

      <main className="flex-1">
        {/* ════════════════════════════════════════
            HERO
           ════════════════════════════════════════ */}
        <section className="relative pt-28 sm:pt-36 pb-20 sm:pb-28 overflow-hidden">
          {/* Decorative background shapes */}
          <div className="absolute top-20 -right-20 w-96 h-96 bg-mint/20 rounded-full blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-10 -left-16 w-72 h-72 bg-peach/20 rounded-full blur-3xl" aria-hidden="true" />

          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Text */}
              <div className="space-y-7 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-mint/40 text-forest text-sm font-medium rounded-full">
                  <span className="w-1.5 h-1.5 bg-forest rounded-full" />
                  School WASH Monitoring Platform
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-serif font-bold leading-[1.1] text-balance">
                  Bridging schools to a{' '}
                  <span className="text-forest">healthier tomorrow</span>
                </h1>
                <p className="text-lg sm:text-xl text-charcoal/60 leading-relaxed text-balance">
                  JALSETU helps organisations monitor drinking water, sanitation
                  and hygiene facilities across schools — turning routine inspections
                  into reliable infrastructure.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    size="lg"
                    rightIcon={<ArrowRight size={18} />}
                    onClick={() => navigate('/get-started')}
                  >
                    Get Started
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    See How It Works
                  </Button>
                </div>
              </div>

              {/* Illustration composition */}
              <div className="relative flex justify-center lg:justify-end" aria-hidden="true">
                <div className="relative">
                  {/* Main illustration */}
                  <div className="bg-white/50 rounded-3xl p-6 sm:p-8 border border-charcoal/5 shadow-[var(--shadow-card)]">
                    <SchoolIllustration size={280} className="w-full max-w-[280px] h-auto" />
                  </div>
                  {/* Floating water card */}
                  <div className="absolute -top-4 -left-6 sm:-left-10 bg-white/90 backdrop-blur rounded-2xl p-3 shadow-[var(--shadow-card-hover)] border border-charcoal/5">
                    <WaterIllustration size={64} />
                  </div>
                  {/* Floating handwash card */}
                  <div className="absolute -bottom-4 -right-4 sm:-right-8 bg-white/90 backdrop-blur rounded-2xl p-3 shadow-[var(--shadow-card-hover)] border border-charcoal/5">
                    <HandwashIllustration size={64} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            THE PROBLEM
           ════════════════════════════════════════ */}
        <section id="problem" className="py-20 sm:py-28 bg-white/40 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-5 mb-14">
              <span className="text-sm font-semibold text-forest uppercase tracking-wider">The Challenge</span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-balance">
                School WASH facilities need consistent monitoring
              </h2>
              <p className="text-lg text-charcoal/60 leading-relaxed text-balance">
                Millions of children attend schools where water, sanitation and
                hygiene infrastructure exists but is unreliable. The gap is not
                just in building facilities — it is in keeping them working.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                figure="29%"
                description="of schools worldwide lacked basic drinking water services as of 2022"
                source="WHO/UNICEF JMP, 2023"
                icon={<WaterIllustration size={48} />}
                accent="bg-mint/30"
              />
              <StatCard
                figure="28%"
                description="of schools globally had no basic sanitation facilities in 2022"
                source="WHO/UNICEF JMP, 2023"
                icon={<SanitationIllustration size={48} />}
                accent="bg-peach/30"
              />
              <StatCard
                figure="42%"
                description="of schools lacked basic hygiene services, including handwashing with soap, in 2022"
                source="WHO/UNICEF JMP, 2023"
                icon={<HandwashIllustration size={48} />}
                accent="bg-butter/30"
              />
            </div>

            <p className="text-center text-xs text-charcoal/40 mt-8">
              Statistics from the WHO/UNICEF Joint Monitoring Programme for Water Supply, Sanitation and Hygiene.
              Data represents global estimates for the year indicated.
            </p>
          </div>
        </section>

        {/* ════════════════════════════════════════
            HOW IT WORKS
           ════════════════════════════════════════ */}
        <section id="how-it-works" className="py-20 sm:py-28 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-5 mb-16">
              <span className="text-sm font-semibold text-forest uppercase tracking-wider">How It Works</span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-balance">
                Four steps to reliable facilities
              </h2>
              <p className="text-lg text-charcoal/60 text-balance">
                A simple, repeating cycle that keeps every water point, toilet
                and handwashing station in working order.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5">
              <StepCard
                step={1}
                icon={<ClipboardCheck size={24} className="text-forest" />}
                title="Inspect"
                description="Teachers and inspectors walk through each facility with a guided checklist, recording conditions on the spot."
              />
              <StepCard
                step={2}
                icon={<AlertTriangle size={24} className="text-forest" />}
                title="Report"
                description="Issues are automatically flagged and routed to the right people — school administrators and maintenance teams."
              />
              <StepCard
                step={3}
                icon={<Wrench size={24} className="text-forest" />}
                title="Repair"
                description="Maintenance staff receive prioritised work orders with location details and can track repair progress."
              />
              <StepCard
                step={4}
                icon={<ShieldCheck size={24} className="text-forest" />}
                title="Verify"
                description="Completed repairs are confirmed through follow-up inspections, closing the loop and ensuring accountability."
              />
            </div>

            {/* Connecting line (desktop) */}
            <div className="hidden lg:block relative -mt-[8.5rem] mb-[8.5rem] mx-auto max-w-4xl">
              <div className="h-0.5 bg-gradient-to-r from-forest/0 via-forest/20 to-forest/0" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            PLATFORM OVERVIEW
           ════════════════════════════════════════ */}
        <section id="platform-overview" className="py-20 sm:py-28 bg-white/40 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-5 mb-14">
              <span className="text-sm font-semibold text-forest uppercase tracking-wider">Platform Overview</span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-balance">
                Everyone plays a part
              </h2>
              <p className="text-lg text-charcoal/60 text-balance">
                JALSETU connects the people responsible for school WASH —
                from district-level organisations to the staff maintaining
                each individual tap and toilet.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <RoleCard
                icon={<Building2 size={22} className="text-forest" />}
                title="Organisation Administrators"
                description="Oversee multiple schools. Track facility health across your network, identify patterns and allocate resources where they matter most."
                color="bg-mint/25"
              />
              <RoleCard
                icon={<GraduationCap size={22} className="text-forest" />}
                title="School Administrators"
                description="Manage your school's facilities, review inspection results, approve maintenance requests and ensure your students have what they need."
                color="bg-peach/25"
              />
              <RoleCard
                icon={<Search size={22} className="text-forest" />}
                title="Teachers & Inspectors"
                description="Conduct guided facility inspections using simple checklists. Flag issues directly from the field without paperwork or delays."
                color="bg-butter/25"
              />
              <RoleCard
                icon={<HardHat size={22} className="text-forest" />}
                title="Maintenance Staff"
                description="Receive prioritised repair requests with clear descriptions and locations. Update repair progress so everyone stays informed."
                color="bg-mint/15"
              />
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            OUR IMPACT
           ════════════════════════════════════════ */}
        <section id="impact" className="py-20 sm:py-28 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-5 mb-14">
              <span className="text-sm font-semibold text-forest uppercase tracking-wider">Our Impact</span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-balance">
                What we aim to measure
              </h2>
              <p className="text-lg text-charcoal/60 text-balance">
                JALSETU is designed to track meaningful indicators that reflect
                whether school WASH facilities are truly working for children.
                These are the measures we will report as the platform is adopted.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <ImpactCard
                icon={<CheckCircle2 size={24} className="text-forest" />}
                title="Functional Facility Rate"
                description="The percentage of water, sanitation and hygiene facilities that are confirmed functional through regular inspections."
              />
              <ImpactCard
                icon={<TrendingUp size={24} className="text-forest" />}
                title="Inspection Coverage"
                description="How consistently facilities are inspected across all registered schools — aiming for complete, timely coverage every cycle."
              />
              <ImpactCard
                icon={<Clock size={24} className="text-forest" />}
                title="Verified Repair Time"
                description="The time between an issue being reported and a follow-up inspection confirming the repair is complete."
              />
            </div>

            <Card className="mt-10 max-w-2xl mx-auto text-center !bg-mint/20 !border-forest/10">
              <p className="text-sm text-charcoal/60">
                <span className="font-semibold text-forest">Note:</span>{' '}
                JALSETU is in active development. Impact figures will be published
                once the platform is deployed and generating verified inspection data.
                We do not report projected or estimated results.
              </p>
            </Card>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CLOSING CTA
           ════════════════════════════════════════ */}
        <section className="py-20 sm:py-28 bg-forest text-ivory relative overflow-hidden">
          {/* Decorative shapes */}
          <div className="absolute top-0 left-0 w-72 h-72 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" aria-hidden="true" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" aria-hidden="true" />

          <div className="relative max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-7">
            <div className="flex justify-center opacity-70" aria-hidden="true">
              <MaintenanceIllustration size={80} />
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ivory">
              Ready to improve facility reliability?
            </h2>
            <p className="text-lg text-ivory/70 max-w-xl mx-auto text-balance">
              Whether you manage a single school or coordinate WASH programmes
              across a district, JALSETU gives you the tools to keep every
              facility working.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Button
                size="lg"
                className="!bg-ivory !text-forest hover:!bg-ivory-dark"
                rightIcon={<ArrowRight size={18} />}
                onClick={() => navigate('/get-started')}
              >
                Get Started
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="!border-ivory/40 !text-ivory hover:!bg-ivory/10"
                onClick={() => navigate('/signin')}
              >
                Sign In
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/* ═══════════════════════════════════════════
   Private sub-components (landing page only)
   ═══════════════════════════════════════════ */

function StatCard({
  figure,
  description,
  source,
  icon,
  accent,
}: {
  figure: string;
  description: string;
  source: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 ${accent} rounded-bl-[3rem]`} aria-hidden="true" />
      <div className="relative space-y-4">
        <div className="opacity-80">{icon}</div>
        <p className="text-4xl font-serif font-bold text-forest">{figure}</p>
        <p className="text-charcoal/70 text-sm leading-relaxed">{description}</p>
        <p className="text-xs text-charcoal/40 italic">{source}</p>
      </div>
    </Card>
  );
}

function StepCard({
  step,
  icon,
  title,
  description,
}: {
  step: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="relative text-center space-y-4 p-6">
      {/* Step number */}
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-forest/8 text-forest text-sm font-bold font-serif">
        {step}
      </div>
      {/* Icon */}
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-mint/40">
        {icon}
      </div>
      <h3 className="text-xl font-serif font-bold">{title}</h3>
      <p className="text-charcoal/60 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function RoleCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <Card className="flex gap-5 items-start">
      <div className={`shrink-0 w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
        {icon}
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-serif font-bold">{title}</h3>
        <p className="text-charcoal/60 text-sm leading-relaxed">{description}</p>
      </div>
    </Card>
  );
}

function ImpactCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="text-center space-y-4">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-forest/8">
        {icon}
      </div>
      <h3 className="text-lg font-serif font-bold">{title}</h3>
      <p className="text-charcoal/60 text-sm leading-relaxed">{description}</p>
    </Card>
  );
}
