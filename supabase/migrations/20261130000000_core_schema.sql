-- ============================================================================
-- JALSETU Core Database Schema (PostgreSQL / Supabase Migration)
-- Phase: Submission-Ready Backend Architecture
-- Timestamp: 2026-11-30 00:00:00
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organizations Table
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    state TEXT NOT NULL,
    district TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Profiles Table (Linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('org_admin', 'school_admin', 'inspector', 'maintenance')),
    role_title TEXT NOT NULL,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    assigned_location TEXT,
    phone_number TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Schools Table
CREATE TABLE IF NOT EXISTS public.schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    district TEXT NOT NULL,
    block TEXT,
    address TEXT NOT NULL,
    pincode TEXT,
    contact_person TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    student_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'unknown' CHECK (status IN ('functional', 'needs_repair', 'non_functional', 'unknown')),
    last_inspection_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Facilities Table (Drinking water, handwashing, toilets, storage tanks, kitchen water)
CREATE TABLE IF NOT EXISTS public.facilities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('drinking_water', 'handwashing', 'toilet', 'water_tank', 'kitchen_water')),
    location TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'unknown' CHECK (status IN ('functional', 'needs_repair', 'under_maintenance', 'non_functional', 'unknown')),
    last_inspection_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_school_facility_code UNIQUE (school_id, code)
);

-- 5. Inspections Table
CREATE TABLE IF NOT EXISTS public.inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    facility_id UUID NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
    inspector_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    inspector_name TEXT NOT NULL,
    inspection_date DATE NOT NULL,
    checklist_id TEXT NOT NULL,
    outcome_status TEXT NOT NULL CHECK (outcome_status IN ('functional', 'needs_repair', 'non_functional')),
    responses JSONB NOT NULL DEFAULT '{}'::jsonb,
    failed_items_count INTEGER NOT NULL DEFAULT 0,
    observations TEXT,
    photos JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Inspection Findings Table (Extracted actionable issues)
CREATE TABLE IF NOT EXISTS public.findings (
    id TEXT PRIMARY KEY,
    inspection_id UUID NOT NULL REFERENCES public.inspections(id) ON DELETE CASCADE,
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    facility_id UUID NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('safety', 'cleanliness', 'supply', 'hardware')),
    severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    follow_up_status TEXT NOT NULL DEFAULT 'unassigned' CHECK (follow_up_status IN ('unassigned', 'assigned', 'in_progress', 'resolved')),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Maintenance Requests Table
CREATE TABLE IF NOT EXISTS public.maintenance_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_code TEXT NOT NULL UNIQUE,
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    facility_id UUID NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
    finding_id TEXT REFERENCES public.findings(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('critical', 'high', 'medium', 'low')),
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'assigned', 'in_progress', 'completed', 'verified', 'rejected', 'resolved')),
    created_by_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    assigned_staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assigned_staff_name TEXT,
    assigned_date TIMESTAMPTZ,
    target_completion_date DATE,
    actual_completion_date TIMESTAMPTZ,
    verified_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    verification_notes TEXT,
    rejection_count INTEGER NOT NULL DEFAULT 0,
    rejection_history JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Maintenance Work Updates & Completion Evidence Table
CREATE TABLE IF NOT EXISTS public.maintenance_work_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.maintenance_requests(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    author_name TEXT NOT NULL,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    notes TEXT NOT NULL,
    evidence_photos JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_schools_org ON public.schools(organization_id);
CREATE INDEX IF NOT EXISTS idx_facilities_school ON public.facilities(school_id);
CREATE INDEX IF NOT EXISTS idx_facilities_type ON public.facilities(type);
CREATE INDEX IF NOT EXISTS idx_inspections_school ON public.inspections(school_id);
CREATE INDEX IF NOT EXISTS idx_inspections_facility ON public.inspections(facility_id);
CREATE INDEX IF NOT EXISTS idx_inspections_date ON public.inspections(inspection_date DESC);
CREATE INDEX IF NOT EXISTS idx_findings_school ON public.findings(school_id);
CREATE INDEX IF NOT EXISTS idx_findings_facility ON public.findings(facility_id);
CREATE INDEX IF NOT EXISTS idx_findings_status ON public.findings(follow_up_status);
CREATE INDEX IF NOT EXISTS idx_maintenance_school ON public.maintenance_requests(school_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_facility ON public.maintenance_requests(facility_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_status ON public.maintenance_requests(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_assigned ON public.maintenance_requests(assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_work_updates_request ON public.maintenance_work_updates(request_id);
