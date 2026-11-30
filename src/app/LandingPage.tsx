/**
 * JALSETU — Public Landing Page
 *
 * A polished, editorial-style introduction to the platform.
 * Uses existing foundation components and illustrations.
 * All statistics are real and attributed. No invented results.
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card } from '@/components/ui';
import heroWaterImg from '@/assets/images/hero-water.jpg';
import {
  WaterIllustration,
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
  Globe2,
  ExternalLink,
  Droplets,
  BookOpen,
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

              {/* Visual Hero Showcase: Authentic Field Photography & Telemetry */}
              <div className="relative flex justify-center lg:justify-end">
                <div className="relative w-full max-w-xl">
                  {/* Photography Frame with subtle hovering float */}
                  <div className="bg-white/80 backdrop-blur-md rounded-3xl p-3 sm:p-4 border border-charcoal/10 shadow-[var(--shadow-card-hover)] transition-all duration-300 animate-float-slow">
                    <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-charcoal/5">
                      <img
                        src={heroWaterImg}
                        alt="Community and school drinking water access"
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                        loading="eager"
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith('/hero-water.jpg')) {
                            e.currentTarget.src = '/hero-water.jpg';
                          }
                        }}
                      />
                      {/* Gradient overlay for readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-black/20" />
                      
                      <div className="absolute top-3 right-3">
                        <span className="text-[11px] font-semibold tracking-wide bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full border border-white/25 shadow-xs">
                          Active Monitoring
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 text-white">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-forest/85 backdrop-blur-xs px-2.5 py-0.5 rounded text-ivory">
                          Field Documented
                        </span>
                        <p className="text-sm font-medium mt-1 text-white/95 leading-snug drop-shadow-xs">
                          Ensuring uninterrupted potable water and sanitation access across every classroom.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Floating problem context card */}
                  <div className="absolute -bottom-5 -left-4 sm:-left-6 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-[var(--shadow-card-hover)] border border-charcoal/8 max-w-[240px]">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-[11px] font-bold text-charcoal uppercase tracking-wider">The Problem</span>
                    </div>
                    <p className="text-xs text-charcoal/70 leading-snug">
                      Unmonitored facilities break down or dispense contaminated water, forcing students into queues instead of classrooms.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Scroll Indicator Guide */}
            <div className="flex justify-center pt-10 sm:pt-14">
              <button
                type="button"
                onClick={() => {
                  document.getElementById('problem')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group flex flex-col items-center gap-2 text-xs text-charcoal/50 hover:text-forest transition-colors cursor-pointer"
              >
                <span className="font-semibold tracking-wider uppercase text-[11px]">Scroll to explore</span>
                <div className="w-6 h-10 rounded-full border-2 border-charcoal/20 group-hover:border-forest/60 flex items-start justify-center p-1.5 transition-colors">
                  <span className="w-1.5 h-2.5 rounded-full bg-forest animate-scroll-bounce" />
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            THE PROBLEM
           ════════════════════════════════════════ */}
        <section id="problem" className="py-20 sm:py-28 bg-white/40 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <RevealOnScroll>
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
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <RevealOnScroll delay={0}>
                <StatCard
                  figure="29%"
                  description="of schools worldwide lacked basic drinking water services as of 2022"
                  source="WHO/UNICEF JMP, 2023"
                  icon={<WaterIllustration size={48} />}
                  accent="bg-mint/30"
                />
              </RevealOnScroll>
              <RevealOnScroll delay={150}>
                <StatCard
                  figure="28%"
                  description="of schools globally had no basic sanitation facilities in 2022"
                  source="WHO/UNICEF JMP, 2023"
                  icon={<SanitationIllustration size={48} />}
                  accent="bg-peach/30"
                />
              </RevealOnScroll>
              <RevealOnScroll delay={300}>
                <StatCard
                  figure="42%"
                  description="of schools lacked basic hygiene services, including handwashing with soap, in 2022"
                  source="WHO/UNICEF JMP, 2023"
                  icon={<HandwashIllustration size={48} />}
                  accent="bg-butter/30"
                />
              </RevealOnScroll>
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
            <RevealOnScroll>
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
            </RevealOnScroll>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5">
              <RevealOnScroll delay={0}>
                <StepCard
                  step={1}
                  icon={<ClipboardCheck size={24} className="text-forest" />}
                  title="Inspect"
                  description="Teachers and inspectors walk through each facility with a guided checklist, recording conditions on the spot."
                />
              </RevealOnScroll>
              <RevealOnScroll delay={120}>
                <StepCard
                  step={2}
                  icon={<AlertTriangle size={24} className="text-forest" />}
                  title="Report"
                  description="Issues are automatically flagged and routed to the right people — school administrators and maintenance teams."
                />
              </RevealOnScroll>
              <RevealOnScroll delay={240}>
                <StepCard
                  step={3}
                  icon={<Wrench size={24} className="text-forest" />}
                  title="Repair"
                  description="Maintenance staff receive prioritised work orders with location details and can track repair progress."
                />
              </RevealOnScroll>
              <RevealOnScroll delay={360}>
                <StepCard
                  step={4}
                  icon={<ShieldCheck size={24} className="text-forest" />}
                  title="Verify"
                  description="Completed repairs are confirmed through follow-up inspections, closing the loop and ensuring accountability."
                />
              </RevealOnScroll>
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
              <RevealOnScroll delay={0}>
                <RoleCard
                  icon={<Building2 size={22} className="text-forest" />}
                  title="Organisation Administrators"
                  description="Oversee multiple schools. Track facility health across your network, identify patterns and allocate resources where they matter most."
                  color="bg-mint/25"
                />
              </RevealOnScroll>
              <RevealOnScroll delay={150}>
                <RoleCard
                  icon={<GraduationCap size={22} className="text-forest" />}
                  title="School Administrators"
                  description="Manage your school's facilities, review inspection results, approve maintenance requests and ensure your students have what they need."
                  color="bg-peach/25"
                />
              </RevealOnScroll>
              <RevealOnScroll delay={300}>
                <RoleCard
                  icon={<Search size={22} className="text-forest" />}
                  title="Teachers & Inspectors"
                  description="Conduct guided facility inspections using simple checklists. Flag issues directly from the field without paperwork or delays."
                  color="bg-butter/25"
                />
              </RevealOnScroll>
              <RevealOnScroll delay={450}>
                <RoleCard
                  icon={<HardHat size={22} className="text-forest" />}
                  title="Maintenance Staff"
                  description="Receive prioritised repair requests with clear descriptions and locations. Update repair progress so everyone stays informed."
                  color="bg-mint/15"
                />
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            SDG ALIGNMENT
           ════════════════════════════════════════ */}
        <section id="sdg-alignment" className="py-20 sm:py-28 bg-white/60 scroll-mt-20 border-y border-charcoal/8">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-mint/40 text-forest text-xs font-semibold rounded-full uppercase tracking-wider">
                <Globe2 size={14} />
                <span>Global Development Agenda</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-balance text-charcoal">
                Our contribution to the Sustainable Development Goals
              </h2>
              <p className="text-base sm:text-lg text-charcoal/65 leading-relaxed text-balance">
                Reliable water, sanitation, and hygiene in schools are foundational to child health, dignity, and learning continuity. JALSETU provides the monitoring and verification infrastructure supporting progress toward these global targets.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              
              {/* SDG 6 Card */}
              <RevealOnScroll delay={0}>
                <div className="h-full p-6 sm:p-8 rounded-3xl bg-white border border-charcoal/10 shadow-[var(--shadow-card)] flex flex-col justify-between hover:shadow-[var(--shadow-card-hover)] transition-all">
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#00AED9] text-white flex items-center justify-center font-bold text-lg shadow-xs">
                          6
                        </div>
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#00AED9]">
                            Goal 6 &bull; Clean Water & Sanitation
                          </span>
                          <h3 className="text-xl font-serif font-bold text-charcoal">
                            Ensure availability & sustainable management of water & sanitation for all
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-charcoal/70 leading-relaxed">
                      JALSETU empowers school administrators and community inspectors to continuously track drinking-water point flow, handwashing stations with soap, and functional toilets, ensuring facility breakdowns are identified and repaired rapidly.
                    </p>

                    <div className="space-y-3 pt-2 border-t border-charcoal/8 text-xs text-charcoal/75">
                      <div className="flex items-start gap-2.5">
                        <span className="px-1.5 py-0.5 rounded bg-mint font-bold text-forest text-[11px] shrink-0 mt-0.5">
                          Target 6.2
                        </span>
                        <p>
                          <strong>Sanitation & Hygiene:</strong> Monitoring separate, functional school toilet blocks and handwashing points with soap, paying particular attention to the needs of girls and vulnerable students.
                        </p>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="px-1.5 py-0.5 rounded bg-mint font-bold text-forest text-[11px] shrink-0 mt-0.5">
                          Target 6.b
                        </span>
                        <p>
                          <strong>Local Community Management:</strong> Equipping headmasters, teachers, and local maintenance personnel with structured tools to monitor and maintain their own campus water infrastructure.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-4 border-t border-charcoal/6 flex items-center justify-between">
                    <a
                      href="https://sdgs.un.org/goals/goal6"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00AED9] hover:underline cursor-pointer"
                    >
                      <span>Official UN SDG 6 Target Details</span>
                      <ExternalLink size={13} />
                    </a>
                    <Droplets size={20} className="text-[#00AED9]/50" />
                  </div>
                </div>
              </RevealOnScroll>

              {/* SDG 4 Card */}
              <RevealOnScroll delay={150}>
                <div className="h-full p-6 sm:p-8 rounded-3xl bg-white border border-charcoal/10 shadow-[var(--shadow-card)] flex flex-col justify-between hover:shadow-[var(--shadow-card-hover)] transition-all">
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#C5192D] text-white flex items-center justify-center font-bold text-lg shadow-xs">
                          4
                        </div>
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C5192D]">
                            Goal 4 &bull; Quality Education
                          </span>
                          <h3 className="text-xl font-serif font-bold text-charcoal">
                            Ensure inclusive & equitable quality education for all
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-charcoal/70 leading-relaxed">
                      Children cannot learn effectively if they are thirsty, sickened by contaminated water, or forced to leave campus due to unusable toilets. Reliable school WASH is proven to reduce absenteeism and promote equitable school attendance.
                    </p>

                    <div className="space-y-3 pt-2 border-t border-charcoal/8 text-xs text-charcoal/75">
                      <div className="flex items-start gap-2.5">
                        <span className="px-1.5 py-0.5 rounded bg-peach font-bold text-amber-900 text-[11px] shrink-0 mt-0.5">
                          Target 4.a
                        </span>
                        <p>
                          <strong>Inclusive Learning Environments:</strong> Building and upgrading education facilities that are child, disability, and gender-sensitive, providing safe, non-violent, inclusive, and effective learning environments for all children.
                        </p>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="px-1.5 py-0.5 rounded bg-peach font-bold text-amber-900 text-[11px] shrink-0 mt-0.5">
                          Attendance
                        </span>
                        <p>
                          <strong>Gender Dignity & Retention:</strong> Private, functional sanitation and handwashing facilities directly support adolescent girls staying in school during menstruation, preventing preventable drop-out.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-4 border-t border-charcoal/6 flex items-center justify-between">
                    <a
                      href="https://sdgs.un.org/goals/goal4"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5192D] hover:underline cursor-pointer"
                    >
                      <span>Official UN SDG 4 Target Details</span>
                      <ExternalLink size={13} />
                    </a>
                    <BookOpen size={20} className="text-[#C5192D]/50" />
                  </div>
                </div>
              </RevealOnScroll>

            </div>

            {/* Official SDG Non-Endorsement & Transparency Notice */}
            <RevealOnScroll delay={200}>
              <div className="mt-8 max-w-3xl mx-auto p-4 rounded-2xl bg-ivory/80 border border-charcoal/10 text-center">
                <p className="text-xs text-charcoal/60 leading-relaxed">
                  <strong className="text-charcoal font-semibold">Transparency & SDG Alignment:</strong>{' '}
                  JALSETU is an independent digital monitoring tool engineered to support local schools, education departments, and civic organizations in tracking and maintaining basic WASH services. The platform is not officially certified by, endorsed by, or affiliated with the United Nations. JALSETU supports monitoring and local action contributing toward these goals.
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* ════════════════════════════════════════
            OUR IMPACT
           ════════════════════════════════════════ */}
        <section id="impact" className="py-20 sm:py-28 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <RevealOnScroll>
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
            </RevealOnScroll>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <RevealOnScroll delay={0}>
                <ImpactCard
                  icon={<CheckCircle2 size={24} className="text-forest" />}
                  title="Functional Facility Rate"
                  description="The percentage of water, sanitation and hygiene facilities that are confirmed functional through regular inspections."
                />
              </RevealOnScroll>
              <RevealOnScroll delay={150}>
                <ImpactCard
                  icon={<TrendingUp size={24} className="text-forest" />}
                  title="Inspection Coverage"
                  description="How consistently facilities are inspected across all registered schools — aiming for complete, timely coverage every cycle."
                />
              </RevealOnScroll>
              <RevealOnScroll delay={300}>
                <ImpactCard
                  icon={<Clock size={24} className="text-forest" />}
                  title="Verified Repair Time"
                  description="The time between an issue being reported and a follow-up inspection confirming the repair is complete."
                />
              </RevealOnScroll>
            </div>

            <RevealOnScroll delay={200}>
              <Card className="mt-10 max-w-2xl mx-auto text-center !bg-mint/20 !border-forest/10">
                <p className="text-sm text-charcoal/60">
                  <span className="font-semibold text-forest">Note:</span>{' '}
                  JALSETU is in active development. Impact figures will be published
                  once the platform is deployed and generating verified inspection data.
                  We do not report projected or estimated results.
                </p>
              </Card>
            </RevealOnScroll>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CLOSING CTA
           ════════════════════════════════════════ */}
        <section className="py-20 sm:py-28 bg-forest text-ivory relative overflow-hidden">
          {/* Decorative shapes */}
          <div className="absolute top-0 left-0 w-72 h-72 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" aria-hidden="true" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" aria-hidden="true" />

          <RevealOnScroll>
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
          </RevealOnScroll>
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

function RevealOnScroll({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[var(--ease-out-soft)] ${
        isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
