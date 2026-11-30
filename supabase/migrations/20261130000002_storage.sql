-- ============================================================================
-- JALSETU Storage Configuration Migration
-- Phase: Submission-Ready Backend Architecture
-- Timestamp: 2026-11-30 00:00:02
-- ============================================================================

-- Create storage buckets for visual audit and repair verification evidence
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('inspection-photos', 'inspection-photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('maintenance-evidence', 'maintenance-evidence', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 1. Storage RLS Policies: inspection-photos
CREATE POLICY "Public Read for Inspection Photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'inspection-photos');

CREATE POLICY "Authenticated Users can upload Inspection Photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'inspection-photos' AND
    (LOWER(SUBSTRING(name FROM '\.([^\.]+)$')) IN ('jpg', 'jpeg', 'png', 'webp'))
  );

-- 2. Storage RLS Policies: maintenance-evidence
CREATE POLICY "Public Read for Maintenance Evidence"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'maintenance-evidence');

CREATE POLICY "Authenticated Users can upload Maintenance Evidence"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'maintenance-evidence' AND
    (LOWER(SUBSTRING(name FROM '\.([^\.]+)$')) IN ('jpg', 'jpeg', 'png', 'webp'))
  );
