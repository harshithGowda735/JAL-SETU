# JALSETU
> **Bridging schools to a healthier tomorrow.**  
> *Mission: Improving the reliability of drinking-water, sanitation and hygiene (WASH) facilities in schools.*

**JALSETU** is a social-impact multi-school web platform for monitoring, maintaining, and reporting on school drinking-water, sanitation, and hygiene facilities. It provides role-adaptive workspaces for State & District Administrators, School Administrators, Teachers / Field Inspectors, and Maintenance Technicians.

---

## 🎯 Sustainable Development Goals (SDG) Alignment

JALSETU is designed in direct alignment with the United Nations Sustainable Development Goals:

- **[SDG 6: Clean Water and Sanitation](https://sdgs.un.org/goals/goal6)**
  - **Target 6.2**: Adequate and equitable sanitation and hygiene for all, paying special attention to the needs of children in educational institutions.
  - **Target 6.b**: Strengthening the participation of local school administrative communities in improving water and sanitation management.
- **[SDG 4: Quality Education](https://sdgs.un.org/goals/goal4)**
  - **Target 4.a**: Build and upgrade child, disability, and gender-sensitive education facilities and provide safe, inclusive, and effective learning environments with uninterrupted potable water and functional latrines.

*Note: JALSETU is an independent monitoring tool built to support SDG alignment; United Nations endorsement is neither expressed nor implied.*

---

## 🌟 Key Capabilities & Workflows

1. **Role-Adaptive Workspaces**:
   - **Platform / Org Administrator**: Multi-school cluster oversight, cross-district condition rates, repair dispatching, and audit telemetry.
   - **School Administrator**: Campus WASH asset registry, routine audit triggers, and maintenance order verification.
   - **Teacher / Field Inspector**: Mobile-first 5-step checklist walkthroughs with local evidence photography.
   - **Maintenance Specialist**: Dedicated technician workbench (`/maintenance`) for tracking assigned work orders, submitting work updates, and uploading completion photos.
2. **Category-Specific Facility Asset Registry**:
   - 🚰 Drinking-water points (borewells, filtration units, tap stands)
   - 🧼 Handwashing stations (washbasins with drainage)
   - 🚻 Sanitation & Latrine blocks (gender-segregated and accessible units)
   - 🛢️ Water storage tanks (overhead tanks and cisterns)
   - 🍲 Kitchen water points (clean water for mid-day meals)
3. **Structured Inspection Engine**:
   - Mobile-first audit checklists aligned with UNICEF & WHO WASH in Schools standards.
   - Deterministic finding generation with categorized severity (`Critical`, `High`, `Medium`, `Low`).
   - Conservative condition evaluation (facilities are unknown until inspected; single failure downgrades status).
4. **End-to-End Maintenance Dispatch & Verification**:
   - Complete repair lifecycle: `Submitted` → `Assigned` → `In Progress` → `Completed` → `Verified` / `Rejected` → `Resolved`.
   - **Strict Verification Guard**: Technicians cannot verify their own work. Verification requires independent administrator sign-off.
   - Rejection and rework loop tracking.
   - Centralized facility recovery engine: facility status updates to `functional` only when all open repairs are verified.
5. **Impact & Insights Reporting**:
   - Interactive metric charts (Recharts) for condition breakdown and audit timelines.
   - Identification of chronic repeat failure patterns.
   - Privacy-respecting RFC 4180 CSV report export (strictly omits student PII).
6. **Production Settings & Preferences (`/settings`)**:
   - User profile management and organizational identity.
   - WASH alert thresholds and notification frequency controls.
   - Role permissions matrix.
   - Local data storage and cache management.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | React 19, TypeScript, Vite |
| **Styling & Motion** | Tailwind CSS v4, Custom CSS keyframe animations with `prefers-reduced-motion` support |
| **Routing** | React Router v7 |
| **Data Visualizations** | Recharts |
| **Typography & Icons** | Fraunces, DM Sans, Lucide React, Custom SVG Illustrations |
| **State & Persistence** | React Contexts with typed localStorage persistence & clean initial empty states |
| **Backend Readiness** | Complete PostgreSQL DDL schema, Row Level Security (RLS) policies, and Supabase Storage bucket configurations in `supabase/migrations/` |

---

## 📂 Project Architecture

```
platform/
├── public/
│   └── favicon.svg                    # Brand water-drop favicon
├── src/
│   ├── app/
│   │   ├── Router.tsx                 # Route declarations & context providers
│   │   ├── LandingPage.tsx            # Public landing with custom water crisis illustration & SDG section
│   │   ├── DashboardPage.tsx          # Role-adaptive telemetry & quick actions
│   │   └── PreviewPage.tsx            # Living design system style guide
│   ├── assets/
│   │   └── illustrations/             # Original SVG illustrations including WaterCrisisQueueIllustration
│   ├── components/
│   │   ├── layout/                    # AppLayout, Sidebar, PublicNav, Footer
│   │   └── ui/                        # Button, Card, Badge, Input, JalsetuWordmark
│   ├── features/
│   │   ├── auth/                      # Clean standard role profiles & context
│   │   ├── schools/                   # School directory, registration modal & campus details
│   │   ├── facilities/                # Asset registry, category filters & detail views
│   │   ├── inspections/               # Mobile audit checklists, findings & timeline
│   │   ├── maintenance/               # Dispatch workbench, work updates, verification & recovery
│   │   ├── reports/                   # Executive KPIs, Recharts charts, CSV export
│   │   └── settings/                  # User profile, WASH alert preferences, roles & access matrix
│   └── styles/
│       └── index.css                  # Design tokens & accessible motion classes
├── supabase/
│   └── migrations/
│       ├── 20261130000000_core_schema.sql    # PostgreSQL relational schema
│       ├── 20261130000001_rls_policies.sql   # Comprehensive Row-Level Security policies
│       └── 20261130000002_storage.sql        # Evidence storage buckets & upload permissions
├── tests/                             # Automated Jest/Vitest unit test suites (25 passing tests)
├── .env.example                       # Production environment configuration template
└── PROJECT_TRACKER.md                 # Complete milestone tracker and architecture changelog
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm / yarn / pnpm

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/harshithGowda735/JAL-SETU.git
cd platform

# Install dependencies
npm install

# Start local development server
npm run dev
```

### Running Automated Tests

```bash
# Run the complete test suite (25 automated integration tests)
npm test
```

### Production Build

```bash
# Type check and generate production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 🔒 Security & Data Privacy

- **No Student PII**: JALSETU does not capture or store personal identifiable information of students.
- **Verification Separation**: Maintenance staff cannot approve or verify tickets they submitted.
- **Role Isolation**: Direct route access to administrative sections is protected by role guards and permission checks.

---

## 📄 License

This project is licensed under the MIT License.
