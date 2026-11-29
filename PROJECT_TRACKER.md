# JALSETU — Project Tracker

## Project Overview

**JALSETU** is a professional multi-school web platform for monitoring school drinking-water, sanitation and hygiene (WASH) facilities. It provides role-adaptive experiences for organisation administrators, school administrators, teachers/inspectors, and maintenance staff.

## Technology Stack

| Technology     | Version / Notes            |
|----------------|----------------------------|
| React          | ^19.3.1                    |
| Vite           | ^8.4.0                     |
| TypeScript     | ~7.0.2                     |
| Tailwind CSS   | ^4 (via `@tailwindcss/vite`) |
| React Router   | ^7 (`react-router`)        |
| Lucide React   | latest                     |
| Google Fonts   | Fraunces + DM Sans         |

## Folder Structure

```
platform/
├── public/
│   └── favicon.svg                    # Brand water-drop favicon
├── src/
│   ├── app/
│   │   ├── Router.tsx                 # Application routes & Auth/School/Facility/Inspection providers
│   │   ├── LandingPage.tsx            # Public landing page (Phase 2)
│   │   ├── DashboardPage.tsx          # Role-Adaptive Dashboard & Org Overview (Phase 3 & 4.1)
│   │   ├── PreviewPage.tsx            # Design system preview / living style guide
│   │   └── PlaceholderPage.tsx        # "Coming soon" placeholder for unbuilt routes
│   ├── assets/
│   │   └── illustrations/
│   │       └── index.tsx              # 5 original SVG illustration components
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx          # Main shell: sidebar + topbar + role switcher
│   │   │   ├── Sidebar.tsx            # Role-adaptive desktop sidebar + mobile drawer
│   │   │   ├── PublicNav.tsx          # Landing page sticky navigation (Phase 2)
│   │   │   ├── Footer.tsx             # Landing page footer (Phase 2)
│   │   │   └── index.ts
│   │   └── ui/
│   │       ├── Badge.tsx              # Badge + StatusBadge (includes Unknown status)
│   │       ├── Button.tsx             # Button with variants, sizes, loading
│   │       ├── Card.tsx               # Card + CardHeader + CardTitle + CardContent
│   │       ├── Input.tsx              # Input + Textarea + Select
│   │       ├── JalsetuWordmark.tsx    # SVG wordmark with water-bridge motif
│   │       └── index.ts
│   ├── features/
│   │   ├── auth/                      # Authentication & Role Engine (Phase 3)
│   │   │   ├── AuthContext.tsx        # Persona management & role switching context
│   │   │   ├── SignInPage.tsx         # Sign in with 1-click persona quick-switcher
│   │   │   ├── SignUpPage.tsx         # Multi-step onboarding / registration
│   │   │   └── index.ts
│   │   ├── organization/              # Organization workspace models & state
│   │   ├── schools/                   # Schools Directory & Registration (Phase 4.1)
│   │   │   ├── types.ts               # SchoolRecord, Activity, NewSchoolInput types
│   │   │   ├── mockData.ts            # Realistic initial school cluster data
│   │   │   ├── SchoolContext.tsx      # Multi-school state & persistent store
│   │   │   ├── SchoolsPage.tsx        # Directory view with search, filter, card list
│   │   │   ├── AddSchoolModal.tsx     # Validated school registration dialog
│   │   │   ├── SchoolDetailModal.tsx  # Campus WASH overview slide-over modal
│   │   │   └── index.ts
│   │   ├── facilities/                # Facility Inventory & Asset Registry (Phase 4.2)
│   │   │   ├── types.ts               # FacilityRecord, NewFacilityInput, Categories
│   │   │   ├── mockData.ts            # Pre-populated facility mock data
│   │   │   ├── FacilityContext.tsx    # Facility state provider & school sync
│   │   │   ├── FacilitiesPage.tsx     # Facility directory with category & status filters
│   │   │   ├── RegisterFacilityModal.tsx # Validated facility registration dialog
│   │   │   ├── FacilityDetailModal.tsx   # Detailed asset view & audit history
│   │   │   └── index.ts
│   │   ├── inspections/               # Inspection Workflow & Checklists (Phase 5.1)
│   │   │   ├── types.ts               # ChecklistQuestion, InspectionRecord, PhotoAttachment
│   │   │   ├── checklists.ts          # Category checklists & status evaluation logic
│   │   │   ├── mockData.ts            # Historical inspection audit records
│   │   │   ├── InspectionContext.tsx  # Inspection state provider & facility synchronization
│   │   │   ├── InspectionWizard.tsx   # Mobile-first 5-step guided inspection walkthrough
│   │   │   ├── InspectionDetailModal.tsx # Full audit record view with photos & responses
│   │   │   ├── InspectionsPage.tsx    # Inspection landing page & searchable audit log
│   │   │   └── index.ts
│   │   ├── maintenance/               # (empty — future Phase 6)
│   │   └── impact/                    # (empty — future Phase 7)
│   ├── styles/
│   │   └── index.css                  # Tailwind + design tokens + base styles
│   ├── types/
│   │   └── index.ts                   # Shared TypeScript types
│   └── main.tsx                       # Application entry point
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── PROJECT_TRACKER.md
```

## Design Decisions

1. **Colour palette** — Warm, editorial tones (ivory, mint, forest, peach, butter, charcoal) avoiding generic SaaS aesthetics.
2. **Typography** — Fraunces (serif) for headings to give an editorial feel; DM Sans for body text for readability.
3. **Tailwind v4** — Uses `@theme` directive for design tokens. No `tailwind.config.ts` needed.
4. **Path alias** — `@/` maps to `src/` via both `tsconfig` and `vite.config.ts`.
5. **Mobile-First Touch Architecture** — Checklists are designed for one-handed thumb interaction during field walk-through audits with large touch-target response controls.
6. **Checklist Response Granularity** — Supports `Yes`, `No`, `N/A` (where permitted), and `Unknown`. All applicable questions must be answered before advancing to the review stage.
7. **Conservative Operational Status Mapping**:
   - `non_functional`: Any critical check fails (e.g. no water available, dispensing mechanism broken, toilet non-functional).
   - `needs_repair`: Critical checks pass, but non-critical issues exist (e.g. minor tap leak, missing soap, unclean surroundings, accessibility barrier).
   - `unknown`: Any check answered `unknown` or insufficient evidence.
   - `functional`: All applicable operational criteria passed inspection verification.
8. **Potability Standard Disclaimer** — Explicitly notes that field checklists monitor physical operational readiness and do not certify microbiological or chemical potability without laboratory testing.
9. **Persistent Audit History** — Inspection logs are immutably appended to preserve audit history, instantly updating the facility's `lastInspectionDate` and `status`.
10. **Role Permissions**:
    - Organization Admin & School Admin: Can conduct audits and view all relevant logs.
    - Teacher / Inspector: Primary field audit actor.
    - Maintenance Staff: Restricted notice explaining inspections are conducted by auditors and administrators.

## Completed Tasks

### Phase 1 — Foundation ✓
- [x] Scaffolded React + Vite + TypeScript project
- [x] Configured Tailwind CSS v4 and Google Fonts (Fraunces + DM Sans)
- [x] Established global design tokens, wordmark, favicon, and 5 original SVG illustrations
- [x] Built reusable UI components (`Button`, `Card`, `Badge`, `Input`, `Textarea`, `Select`)
- [x] Built responsive sidebar navigation and AppLayout shell
- [x] Verified clean TypeScript compilation and Vite build

### Phase 2 — Public Landing Page ✓
- [x] Created `PublicNav`, `Footer`, and full 7-section public landing page
- [x] Attributed WHO/UNICEF JMP statistics with citation
- [x] Verified clean TypeScript compilation and Vite build

### Phase 3 — Authentication & Role-Adaptive Engine ✓
- [x] Created `AuthContext` with 4 demo personas and local state persistence
- [x] Created `SignInPage` with 1-click evaluation switcher and `SignUpPage` onboarding
- [x] Made `Sidebar` and `AppLayout` role-adaptive with live topbar switcher
- [x] Created role-tailored `DashboardPage`

### Phase 4.1 — Organization Workspace & School Directory ✓
- [x] Defined school domain types and created realistic multi-district mock schools
- [x] Implemented `SchoolContext` with dynamic metrics, live search, and `addSchool` mutation
- [x] Built `AddSchoolModal` with full validation and privacy constraints
- [x] Built `SchoolDetailModal` slide-over preview
- [x] Built `SchoolsPage` (`/schools`) with search, district/status filters, card list, and empty states
- [x] Connected Organization Overview in `DashboardPage` to live `useSchools()` state

### Phase 4.2 — Facility Inventory & Asset Registry ✓
- [x] Extended `FacilityType` to support all 4 categories (`drinking_water`, `handwashing`, `toilet`, `water_tank`)
- [x] Extended `FacilityStatus` to include `unknown` (Uninspected) and updated `StatusBadge`
- [x] Implemented `FacilityContext.tsx` with duplicate code validation and school sync
- [x] Built `RegisterFacilityModal.tsx` and `FacilityDetailModal.tsx`
- [x] Built `FacilitiesPage.tsx` (`/facilities`) with category overview cards, filters, and school switcher

### Phase 5.1 — Inspection Workflow & Mobile Audit Checklists ✓
- [x] Defined inspection domain types (`ChecklistQuestion`, `InspectionRecord`, `PhotoAttachment`, `NewInspectionInput`)
- [x] Defined category-specific checklists for all four WASH categories:
  - [x] Drinking-water point (4 items)
  - [x] Handwashing station (5 items)
  - [x] Toilet & sanitation (5 items)
  - [x] Water storage tank (4 items)
- [x] Implemented `evaluateChecklistOutcome` algorithm enforcing conservative status determination
- [x] Created realistic historical inspection audit records (`INITIAL_MOCK_INSPECTIONS`)
- [x] Implemented `InspectionContext.tsx` with local storage persistence and facility status synchronization
- [x] Built `InspectionWizard.tsx`:
  - [x] Step 1: Select School & Facility Asset
  - [x] Step 2: Category Checklist with touch-friendly segmented controls (Yes, No, N/A, Unknown)
  - [x] Step 3: Observations textarea and local photographic file upload with live previews
  - [x] Step 4: Verification review with real-time outcome preview and reason explanation
  - [x] Step 5: Submission confirmation with option to inspect another asset or view audit log
- [x] Built `InspectionDetailModal.tsx` displaying full audit record, inspector details, answers, and photo attachments
- [x] Built `InspectionsPage.tsx` (`/inspections`):
  - [x] Top metric strip: Audits Conducted, Functional Passed, Repairs Flagged, Monitored Assets
  - [x] Searchable chronological audit history with school and outcome filters
  - [x] Role restriction guard for Maintenance Staff
- [x] Integrated real inspection history into `FacilityDetailModal.tsx`
- [x] Wired route `/inspections` in `Router.tsx` wrapped with `<InspectionProvider>`
- [x] Verified clean TypeScript compilation (`tsc -b` — 0 errors)
- [x] Verified clean Vite production build (888ms, 0 errors)

### Phase 5.2 — Inspection History & Issue Tracking ✓
- [x] Defined `FindingSeverity` (`critical`, `high`, `medium`, `low`), `FollowUpStatus` (`open`, `under_review`, `acknowledged`, `resolved`), and `InspectionFinding` schema in `types.ts`
- [x] Assigned deterministic severities to all checklist questions based on UNICEF/WHO WASH operational risk
- [x] Implemented deterministic finding extraction (`extractFindingsFromInspection`) using `find-${inspection.id}-${question.id}` to guarantee no duplicate findings on re-inspection
- [x] Updated `InspectionContext.tsx` to reactively compute findings, persist follow-up status overrides, and provide finding queries
- [x] Built `FindingDetailModal.tsx` with severity tags, follow-up status selector, audit attribution, observations, photo evidence, and a direct link to the original audit
- [x] Enhanced `InspectionDetailModal.tsx` to highlight failed checklist items and list actionable findings linked directly to `FindingDetailModal`
- [x] Upgraded `InspectionsPage.tsx` with dual tab navigation:
  - [x] **Audit History & Timeline**: Chronological log with failed items highlights, search, school filter, category filter, outcome filter, and date range presets (`7d`, `30d`, `90d`, `all`)
  - [x] **Issue Tracking & Findings**: Severity metric summary strip (Critical, High, Medium, Low, Unresolved), search, severity filter, follow-up status filter, and finding action cards
- [x] Preserved historical integrity: findings link to immutable audit records without modifying past answers
- [x] Maintained role-adaptive scoping: School Admin scopes to their campus, Org Admin accesses all schools, Inspectors audit assigned facilities, and Maintenance staff view issue boards without mutating audits
- [x] Verified clean TypeScript compilation (`tsc -b` — 0 errors)
- [x] Verified clean Vite production build (1.57s, 0 errors)

### Phase 6.1 — Maintenance Request & Repair Dispatch ✓
- [x] Defined `MaintenanceRequest`, `MaintenancePriority`, `MaintenanceStatus`, `MaintenanceStaffMember`, `WorkUpdate`, `CompletionDetails`, `VerificationDetails`, and input types in `types.ts`
- [x] Implemented dedicated status lifecycle transitions in `statusLifecycle.ts`:
  - `Open → Assigned → Acknowledged → In Progress → Completed → Verified → Resolved`
  - Enforced strict role-based verification guard: Maintenance technicians and inspectors cannot verify or resolve their own work
  - Permitted administrator rework/rejection loops back to `in_progress`
- [x] Built `mockData.ts` with staff roster (`AVAILABLE_MAINTENANCE_STAFF`) including technician demo persona "Rajesh Kumar", and pre-populated multi-school work orders
- [x] Implemented `MaintenanceContext.tsx` with local persistence, request creation, assignment, and status transition workflows
- [x] Built `CreateMaintenanceRequestModal.tsx` and `MaintenanceDetailModal.tsx`
- [x] Built `MaintenancePage.tsx` with dedicated `/work` workbench for technicians
- [x] Verified clean TypeScript compilation and production build

### Phase 6.2 — Repair Verification & Facility Recovery ✓
- [x] **Administrator Verification Workflow**:
  - Review technician completion notes, photo attachments, and timestamped evidence
  - Approve verification (`verifyRepair(id, true, notes)` &rarr; `verified`) recording verifier name, role, timestamp, and notes
  - Reject verification (`verifyRepair(id, false, notes)` &rarr; `in_progress`) with mandatory rework reason, incrementing `reworkCount` and appending to `rejectionHistory`
  - Enforced strict action-level role guard: Technicians and inspectors attempting verification receive explicit audit compliance errors
- [x] **Centralized Facility Recovery Engine (`facilityRecovery.ts`)**:
  - `calculateFacilityRecoveryStatus(facility, findings, requests)`:
    - Never blindly sets facility to `functional` on single ticket closure
    - If other unresolved critical defects exist &rarr; facility remains `non_functional`
    - If unresolved non-critical defects exist &rarr; facility remains `needs_repair`
    - Uninspected facilities remain strictly `unknown`
    - Completed but unverified repairs do NOT count as restored functionality
    - Only recovers to `functional` when all checklist findings are resolved and zero unverified requests remain
- [x] **Finding Synchronization & Historical Integrity**:
  - Only the finding linked to the verified work order is resolved upon closure
  - Other findings for that facility remain untouched
  - Rejected repairs do not resolve findings (finding remains `under_review`)
  - Original inspection responses and checklist records remain immutable
- [x] **Repeat Failure Pattern Detection (`repeatFailures.ts`)**:
  - Deterministic historical pattern detector identifying facilities where identical checklist questions failed 2+ times across audit history
  - Shows facility name, code, school, question text, occurrence count, historical dates, and current maintenance status
  - Displays chronic pattern alert cards in `MaintenancePage.tsx` (tab "Repeat Failure Patterns") and warning banners in `FacilityDetailModal.tsx`
  - No predictive AI or forecasting claimed; strictly historical pattern detection from verified audit logs
- [x] **Comprehensive Automated Test Suite (`tests/phase6_2_verification.test.ts`)**:
  - 11 unit tests covering role permission guards, facility recovery calculation rules, and repeat failure pattern detection
  - Integrated into `npm test` script (`node --experimental-strip-types --test`) &rarr; **11 passing, 0 failing**
- [x] **Verified Compilation & Production Build**:
  - `npx tsc -b` &rarr; **0 errors**
  - `npm run build` &rarr; Built in **911ms** (2308 modules transformed)

### Phase 7.1 — School Reports & Impact Insights ✓
- [x] **Core Analytics & Metrics Engine (`metrics.ts`)**:
  - `calculateImpactMetrics()` adhering to strict WASH domain and data integrity rules:
    - Centralized facility recovery evaluation via `calculateFacilityRecoveryStatus`
    - Functional facility rate excludes uninspected/unknown facilities from denominator
    - Never counts completed-but-unverified repairs as verified
    - Verification turnaround time calculated solely for administrator-verified repairs
    - Multi-dimensional filtering by school, district, facility category, and date range preset (`30_DAYS`, `90_DAYS`, `THIS_YEAR`, `ALL`)
    - Zero-division and empty dataset guards ensuring zero `NaN` occurrences
- [x] **Role-Based Data Scoping**:
  - `org_admin`: Full organization cluster analytics across all registered schools
  - `school_admin`: Strictly scoped to user's assigned campus (`userSchoolId`), overriding global filters
  - `inspector` / `maintenance`: Role-tailored operational overview and audit/work order breakdowns
- [x] **Visual Analytics & Reporting UI (`ReportsPage.tsx`)**:
  - KPI metric cards: Monitored students, facility functional rate, inspection coverage, open maintenance requests, and average verification turnaround time
  - Interactive Recharts visualizations:
    - Donut chart: Facility condition distribution (`Functional`, `Needs Repair`, `Non-Functional`, `Uninspected`)
    - Stacked/grouped bar chart: Monthly inspection activity & defect findings trend
    - Maintenance status distribution progress bars
  - Priority Action List: Schools Requiring Attention ranked by calculated urgency score
  - Chronic Pattern Warnings: Repeat defect patterns detected across historical audits
  - Uninspected facilities audit warnings
- [x] **Sanitized CSV Export (`csvExport.ts`)**:
  - Client-side RFC 4180 CSV export adhering to active filters and role scoping
  - Includes executive summary, individual facility condition breakdown, and maintenance work orders
  - Strictly omits student PII and personal contact numbers
- [x] **Navigation & Route Integration**:
  - Replaced `/impact` placeholder route in `Router.tsx` with `<ReportsPage />`
  - Updated `Sidebar.tsx` navigation item to `Impact & Reports` accessible to `org_admin`, `school_admin`, `inspector`, and `maintenance`
- [x] **Comprehensive Automated Unit Tests (`tests/phase7_1_reports.test.ts`)**:
  - 5 targeted test suites covering empty datasets, rate denominators, school_admin scoping, verification turnaround time, and date range filtering
  - Integrated into `npm test` suite &rarr; **16 passing, 0 failing across 4 test suites**
- [x] **Production Build & Typecheck**:
  - `npx tsc -b` &rarr; **0 errors**
  - `npm run build` &rarr; Clean production build in **1.74s**

## Current Task

Phase 7.1 — School Reports & Impact Insights is **complete**.

## Pending Tasks

- [ ] Phase 8: Account & Campus Preferences (`/settings`)
- [ ] Phase 9: Supabase Backend Integration (deferred)

## Files Created or Modified (Phase 7.1)

| File | Action |
|------|--------|
| `src/features/reports/types.ts` | **Created** — Reporting data models, filter presets, and metrics interfaces |
| `src/features/reports/metrics.ts` | **Created** — Metric calculation engine with data integrity and role scoping guards |
| `src/features/reports/csvExport.ts` | **Created** — Sanitized RFC 4180 CSV report export |
| `src/features/reports/ReportsPage.tsx` | **Created** — Interactive impact reports and analytics dashboard |
| `src/features/reports/index.ts` | **Created** — Feature module public exports |
| `tests/phase7_1_reports.test.ts` | **Created** — 5 automated unit tests for report metrics engine |
| `src/app/Router.tsx` | **Modified** — Wired `/impact` route to `<ReportsPage />` |
| `src/components/layout/Sidebar.tsx` | **Modified** — Updated `/impact` navigation label and role permissions |
| `package.json` | **Modified** — Added `recharts` dependency and updated `test` script |
| `PROJECT_TRACKER.md` | **Updated** — Logged Phase 7.1 completion, verification, and tests |

## Verification Results

- **Unit Tests**: `npm test` &rarr; **16 tests passed, 0 failed across 4 test suites** ✓
- **TypeScript**: `tsc -b` &rarr; **0 errors** ✓
- **Vite production build**: Built in **1.74s**, clean output ✓
- **Zero backend dependencies**: 100% reactive client-side store with real-time metric recalculation

## Known Issues

- None.
