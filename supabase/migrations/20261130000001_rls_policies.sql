-- ============================================================================
-- JALSETU Row-Level Security (RLS) Policies
-- Phase: Submission-Ready Backend Architecture
-- Timestamp: 2026-11-30 00:00:01
-- ============================================================================

-- Enable RLS on all operational tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_work_updates ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role FROM public.profiles WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Helper function: get current user organization
CREATE OR REPLACE FUNCTION public.current_user_org_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT organization_id FROM public.profiles WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 1. Profiles Policies
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Org admins can read all profiles in their organization"
  ON public.profiles FOR SELECT
  USING (
    public.current_user_role() = 'org_admin' AND
    organization_id = public.current_user_org_id()
  );

-- 2. Organizations Policies
CREATE POLICY "Org members can read their organization"
  ON public.organizations FOR SELECT
  USING (
    id = public.current_user_org_id()
  );

CREATE POLICY "Org admins can update their organization"
  ON public.organizations FOR UPDATE
  USING (
    id = public.current_user_org_id() AND
    public.current_user_role() = 'org_admin'
  );

-- 3. Schools Policies
CREATE POLICY "Anyone authenticated can view schools in their org"
  ON public.schools FOR SELECT
  TO authenticated
  USING (
    organization_id = public.current_user_org_id()
  );

CREATE POLICY "Org Admins can manage schools"
  ON public.schools FOR ALL
  TO authenticated
  USING (
    public.current_user_role() = 'org_admin' AND
    organization_id = public.current_user_org_id()
  );

-- 4. Facilities Policies
CREATE POLICY "Authenticated users can view facilities in their schools"
  ON public.facilities FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.schools s
      WHERE s.id = facilities.school_id
      AND s.organization_id = public.current_user_org_id()
    )
  );

CREATE POLICY "Admins can insert and update facilities"
  ON public.facilities FOR ALL
  TO authenticated
  USING (
    public.current_user_role() IN ('org_admin', 'school_admin')
  );

-- 5. Inspections Policies
CREATE POLICY "Inspectors and Admins can view inspections"
  ON public.inspections FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.schools s
      WHERE s.id = inspections.school_id
      AND s.organization_id = public.current_user_org_id()
    )
  );

CREATE POLICY "Authorized inspectors can insert inspection audits"
  ON public.inspections FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = inspector_id AND
    public.current_user_role() IN ('inspector', 'school_admin', 'org_admin')
  );

-- 6. Findings Policies
CREATE POLICY "Authenticated users can view findings"
  ON public.findings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.schools s
      WHERE s.id = findings.school_id
      AND s.organization_id = public.current_user_org_id()
    )
  );

CREATE POLICY "Inspectors can insert findings"
  ON public.findings FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('inspector', 'school_admin', 'org_admin')
  );

CREATE POLICY "Admins can update finding follow-up status"
  ON public.findings FOR UPDATE
  TO authenticated
  USING (
    public.current_user_role() IN ('org_admin', 'school_admin')
  );

-- 7. Maintenance Requests Policies
CREATE POLICY "Users can view maintenance requests in their jurisdiction"
  ON public.maintenance_requests FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() IN ('org_admin', 'school_admin') OR
    assigned_staff_id = auth.uid() OR
    created_by_id = auth.uid()
  );

CREATE POLICY "School Admins and Org Admins can create maintenance requests"
  ON public.maintenance_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('org_admin', 'school_admin')
  );

CREATE POLICY "Technicians and Admins can update maintenance tickets"
  ON public.maintenance_requests FOR UPDATE
  TO authenticated
  USING (
    public.current_user_role() IN ('org_admin', 'school_admin') OR
    assigned_staff_id = auth.uid()
  );

-- 8. Maintenance Work Updates Policies
CREATE POLICY "Authenticated users can view work updates for their requests"
  ON public.maintenance_work_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.maintenance_requests mr
      WHERE mr.id = maintenance_work_updates.request_id
    )
  );

CREATE POLICY "Assigned technicians and admins can log work updates"
  ON public.maintenance_work_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id
  );
