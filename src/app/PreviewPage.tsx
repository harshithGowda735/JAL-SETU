/**
 * JALSETU — Design System Preview
 *
 * This page showcases all foundation components, illustrations
 * and design tokens. It serves as a living style guide during development.
 */

import { Button, Card, CardHeader, CardTitle, CardContent, Badge, StatusBadge, Input, Textarea, Select, JalsetuWordmark } from '@/components/ui';
import {
  WaterIllustration,
  SchoolIllustration,
  HandwashIllustration,
  SanitationIllustration,
  MaintenanceIllustration,
} from '@/assets/illustrations';
import { ArrowRight, Plus, Search, Download } from 'lucide-react';
import type { FacilityStatus } from '@/types';

/* ─── Mock data for preview only ─── */
const MOCK_STATS = [
  { label: 'Schools Monitored', value: '24', icon: <SchoolIllustration size={48} /> },
  { label: 'Water Sources', value: '89', icon: <WaterIllustration size={48} /> },
  { label: 'Inspections This Month', value: '156', icon: <HandwashIllustration size={48} /> },
  { label: 'Repairs Pending', value: '7', icon: <MaintenanceIllustration size={48} /> },
];

const FACILITY_STATUSES: FacilityStatus[] = ['functional', 'needs_repair', 'non_functional', 'under_maintenance'];

export function PreviewPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-16">
      {/* ─── Hero section ─── */}
      <section className="text-center space-y-6 py-8">
        <div className="flex justify-center mb-6">
          <JalsetuWordmark size="lg" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-balance">
          School Water & Sanitation<br />
          <span className="text-forest">Monitoring Platform</span>
        </h1>
        <p className="text-lg text-charcoal/60 max-w-2xl mx-auto text-balance">
          A comprehensive platform for tracking drinking water quality, sanitation
          facilities and hygiene practices across schools — ensuring every child
          has access to clean water and safe facilities.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" rightIcon={<ArrowRight size={18} />}>
            Get Started
          </Button>
          <Button variant="outline" size="lg">
            Learn More
          </Button>
        </div>
      </section>

      {/* ─── Illustrations showcase ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Illustrations"
          subtitle="Custom SVG artwork reflecting the platform's identity"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
          {[
            { Comp: WaterIllustration, label: 'Water' },
            { Comp: SchoolIllustration, label: 'School' },
            { Comp: HandwashIllustration, label: 'Handwashing' },
            { Comp: SanitationIllustration, label: 'Sanitation' },
            { Comp: MaintenanceIllustration, label: 'Maintenance' },
          ].map(({ Comp, label }) => (
            <div key={label} className="flex flex-col items-center gap-3">
              <div className="bg-white/60 rounded-2xl p-4 border border-charcoal/5">
                <Comp size={80} />
              </div>
              <span className="text-sm text-charcoal/60 font-medium">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Stat cards ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Overview Cards"
          subtitle="Key metrics displayed in the dashboard — mock data for preview"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MOCK_STATS.map((stat) => (
            <Card key={stat.label} hover>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-charcoal/55 font-medium">{stat.label}</p>
                  <p className="text-3xl font-serif font-bold text-charcoal">{stat.value}</p>
                </div>
                <div className="opacity-70">{stat.icon}</div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ─── Buttons ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Buttons"
          subtitle="All button variants and sizes"
        />
        <Card>
          <div className="space-y-6">
            {/* Variants */}
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">Variants</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </div>
            </div>
            {/* Sizes */}
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">Sizes</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
            </div>
            {/* With icons */}
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">With Icons</p>
              <div className="flex flex-wrap gap-3">
                <Button leftIcon={<Plus size={16} />}>Add School</Button>
                <Button variant="outline" rightIcon={<ArrowRight size={16} />}>View All</Button>
                <Button variant="secondary" leftIcon={<Download size={16} />}>Export</Button>
              </div>
            </div>
            {/* States */}
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">States</p>
              <div className="flex flex-wrap gap-3">
                <Button isLoading>Loading…</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* ─── Badges ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Badges & Status"
          subtitle="Colour-coded labels for categories and facility status"
        />
        <Card>
          <div className="space-y-6">
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">Colour Badges</p>
              <div className="flex flex-wrap gap-2">
                <Badge color="forest">Forest</Badge>
                <Badge color="mint">Mint</Badge>
                <Badge color="peach">Peach</Badge>
                <Badge color="butter">Butter</Badge>
                <Badge color="charcoal">Charcoal</Badge>
                <Badge color="red">Red</Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">With Dot</p>
              <div className="flex flex-wrap gap-2">
                <Badge color="forest" dot>Active</Badge>
                <Badge color="butter" dot>Pending</Badge>
                <Badge color="red" dot>Critical</Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-charcoal/50 font-medium mb-3">Facility Status</p>
              <div className="flex flex-wrap gap-2">
                {FACILITY_STATUSES.map((status) => (
                  <StatusBadge key={status} status={status} size="md" />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* ─── Cards ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Cards"
          subtitle="Composable card components for content presentation"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Delhi Public School</CardTitle>
                <StatusBadge status="functional" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-3">450 students · 12 facilities</p>
              <p className="text-sm text-charcoal/50">Last inspected: 2 days ago</p>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Sunrise Academy</CardTitle>
                <StatusBadge status="needs_repair" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-3">280 students · 8 facilities</p>
              <p className="text-sm text-charcoal/50">Last inspected: 1 week ago</p>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Green Valley School</CardTitle>
                <StatusBadge status="under_maintenance" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-3">320 students · 10 facilities</p>
              <p className="text-sm text-charcoal/50">Last inspected: 3 days ago</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ─── Form Inputs ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Form Inputs"
          subtitle="Text inputs, selects and textareas with validation states"
        />
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="School Name"
              placeholder="Enter school name"
              leftIcon={<Search size={16} />}
            />
            <Input
              label="Contact Email"
              type="email"
              placeholder="admin@school.edu"
              hint="We'll use this for inspection notifications"
            />
            <Select
              label="Facility Type"
              placeholder="Select type…"
              options={[
                { value: 'drinking_water', label: 'Drinking Water' },
                { value: 'toilet', label: 'Toilet' },
                { value: 'handwashing', label: 'Handwashing Station' },
                { value: 'kitchen_water', label: 'Kitchen Water' },
              ]}
            />
            <Input
              label="With Error"
              placeholder="Invalid input"
              defaultValue="bad data"
              error="This field is required"
            />
            <div className="md:col-span-2">
              <Textarea
                label="Notes"
                placeholder="Add any observations about this facility…"
                hint="Optional — will be attached to the inspection report"
              />
            </div>
          </div>
        </Card>
      </section>

      {/* ─── Colour Palette ─── */}
      <section className="space-y-6">
        <SectionHeading
          title="Colour Palette"
          subtitle="Brand colours used throughout the application"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { name: 'Warm Ivory', hex: '#F6F1E7', className: 'bg-ivory border border-charcoal/10', textDark: true },
            { name: 'Soft Mint', hex: '#DCE9D9', className: 'bg-mint', textDark: true },
            { name: 'Forest Green', hex: '#315D4B', className: 'bg-forest', textDark: false },
            { name: 'Warm Peach', hex: '#EBD7C4', className: 'bg-peach', textDark: true },
            { name: 'Butter Yellow', hex: '#F3DFA6', className: 'bg-butter', textDark: true },
            { name: 'Charcoal', hex: '#292F2B', className: 'bg-charcoal', textDark: false },
          ].map((c) => (
            <div key={c.hex} className="space-y-2">
              <div className={`h-20 rounded-xl ${c.className}`} />
              <p className="text-sm font-medium">{c.name}</p>
              <p className="text-xs text-charcoal/50 font-mono">{c.hex}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Typography ─── */}
      <section className="space-y-6 pb-12">
        <SectionHeading
          title="Typography"
          subtitle="Fraunces for headings, DM Sans for body text"
        />
        <Card>
          <div className="space-y-6">
            <div>
              <p className="text-xs text-charcoal/40 uppercase tracking-wider mb-2">Fraunces — Headings</p>
              <h1 className="text-4xl font-serif font-bold">The quick brown fox</h1>
              <h2 className="text-3xl font-serif font-semibold mt-2">jumps over the lazy dog</h2>
              <h3 className="text-2xl font-serif font-semibold mt-2">0123456789</h3>
            </div>
            <div className="border-t border-charcoal/8 pt-6">
              <p className="text-xs text-charcoal/40 uppercase tracking-wider mb-2">DM Sans — Body</p>
              <p className="text-lg">
                JALSETU helps organisations monitor and maintain school drinking water,
                sanitation and hygiene facilities. Regular inspections ensure every child
                has access to clean water and safe, well-maintained facilities.
              </p>
              <p className="text-sm text-charcoal/60 mt-2">
                This is secondary body text, used for descriptions, hints and supporting information.
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

/* ─── Section heading helper ─── */

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="text-2xl font-serif font-bold">{title}</h2>
      <p className="text-charcoal/50 mt-1">{subtitle}</p>
    </div>
  );
}
