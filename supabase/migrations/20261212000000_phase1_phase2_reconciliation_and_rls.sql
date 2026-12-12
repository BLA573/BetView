-- BetView Phase 1 & Phase 2: Schema Constraints, Lead Retention, and RLS Hardening
-- Forward-only & idempotent for live production reconciliation.
-- IMPORTANT: Take a pg_dump backup before executing on production.

BEGIN;

-- ============================================================================
-- PHASE 1: Status CHECK constraints & Lead Retention (ON DELETE SET NULL)
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.properties'::regclass
      AND conname = 'properties_status_check'
  ) THEN
    ALTER TABLE public.properties
      ADD CONSTRAINT properties_status_check
      CHECK (status = ANY (ARRAY['approved'::text, 'pending'::text, 'rejected'::text, 'archived'::text]));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.inquiries'::regclass
      AND conname = 'inquiries_status_check'
  ) THEN
    ALTER TABLE public.inquiries
      ADD CONSTRAINT inquiries_status_check
      CHECK (status = ANY (ARRAY['new'::text, 'in_progress'::text, 'handled'::text]));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.reports'::regclass
      AND conname = 'reports_status_check'
  ) THEN
    ALTER TABLE public.reports
      ADD CONSTRAINT reports_status_check
      CHECK (status = ANY (ARRAY['pending'::text, 'resolved'::text, 'dismissed'::text]));
  END IF;
END $$;

-- Preserve inquiries and visit_requests if a property is ever hard-deleted
ALTER TABLE public.inquiries
  ALTER COLUMN property_id DROP NOT NULL;

ALTER TABLE public.inquiries
  DROP CONSTRAINT IF EXISTS inquiries_property_id_fkey,
  ADD CONSTRAINT inquiries_property_id_fkey
    FOREIGN KEY (property_id) REFERENCES public.properties(id) ON DELETE SET NULL;

ALTER TABLE public.visit_requests
  DROP CONSTRAINT IF EXISTS visit_requests_property_id_fkey,
  ADD CONSTRAINT visit_requests_property_id_fkey
    FOREIGN KEY (property_id) REFERENCES public.properties(id) ON DELETE SET NULL;

-- ============================================================================
-- PHASE 2: Helper Function for Blocked Users
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_user_blocked(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_blocked FROM public.profiles WHERE user_id = _user_id LIMIT 1),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_user_blocked(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_user_blocked(uuid) TO authenticated, service_role;

-- ============================================================================
-- PHASE 2: Properties Moderation Visibility (SELECT RLS)
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view properties" ON public.properties;
DROP POLICY IF EXISTS "Public can view approved properties" ON public.properties;

CREATE POLICY "Public can view approved properties"
  ON public.properties
  FOR SELECT
  TO public
  USING (
    status = 'approved'::text
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
    OR agency_id IN (
      SELECT agency_members.agency_id
      FROM public.agency_members
      WHERE agency_members.user_id = auth.uid()
    )
  );

-- ============================================================================
-- PHASE 2: Enforce is_blocked = false on User Write Policies
-- ============================================================================

-- Inquiries
DROP POLICY IF EXISTS "Users can create inquiries" ON public.inquiries;
CREATE POLICY "Users can create inquiries"
  ON public.inquiries
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

-- Visit Requests
DROP POLICY IF EXISTS "Users can create visit requests" ON public.visit_requests;
CREATE POLICY "Users can create visit requests"
  ON public.visit_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

-- Reports
DROP POLICY IF EXISTS "Users can create reports" ON public.reports;
CREATE POLICY "Users can create reports"
  ON public.reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
    AND NOT public.is_user_blocked(auth.uid())
  );

-- Saved Properties (replace overlapping policies with clean blocked-aware rules)
DROP POLICY IF EXISTS "Users can manage their own saved properties" ON public.saved_properties;
DROP POLICY IF EXISTS "Users can save properties" ON public.saved_properties;
DROP POLICY IF EXISTS "Users can unsave properties" ON public.saved_properties;
DROP POLICY IF EXISTS "Users can view own saved" ON public.saved_properties;

CREATE POLICY "Users can view own saved"
  ON public.saved_properties
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can save properties"
  ON public.saved_properties
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

CREATE POLICY "Users can unsave properties"
  ON public.saved_properties
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

-- Property Alerts
DROP POLICY IF EXISTS "Users can manage their own property alerts" ON public.property_alerts;
DROP POLICY IF EXISTS "Users can view own property alerts" ON public.property_alerts;
DROP POLICY IF EXISTS "Users can insert own property alerts" ON public.property_alerts;
DROP POLICY IF EXISTS "Users can update own property alerts" ON public.property_alerts;
DROP POLICY IF EXISTS "Users can delete own property alerts" ON public.property_alerts;

CREATE POLICY "Users can view own property alerts"
  ON public.property_alerts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own property alerts"
  ON public.property_alerts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

CREATE POLICY "Users can update own property alerts"
  ON public.property_alerts
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

CREATE POLICY "Users can delete own property alerts"
  ON public.property_alerts
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

-- Premium Requests
DROP POLICY IF EXISTS "Users can create premium requests" ON public.premium_requests;
CREATE POLICY "Users can create premium requests"
  ON public.premium_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

-- ============================================================================
-- PHASE 2: Profiles Self-Update Guard & Admin Update Policy
-- ============================================================================

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_blocked(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can update profiles" ON public.profiles;
CREATE POLICY "Admins can update profiles"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.protect_profile_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    IF NEW.is_blocked IS DISTINCT FROM OLD.is_blocked THEN
      RAISE EXCEPTION 'Only administrators can change profile block status';
    END IF;
    IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'Cannot reassign profile user_id';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_admin_fields_trigger ON public.profiles;
CREATE TRIGGER protect_profile_admin_fields_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_admin_fields();

-- ============================================================================
-- PHASE 2: Agencies Privilege-Escalation Guard
-- ============================================================================

CREATE OR REPLACE FUNCTION public.protect_agency_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'Only administrators can change agency status';
    END IF;
    IF NEW.plan_tier IS DISTINCT FROM OLD.plan_tier THEN
      RAISE EXCEPTION 'Only administrators can change agency plan_tier';
    END IF;
    IF NEW.approved_at IS DISTINCT FROM OLD.approved_at THEN
      RAISE EXCEPTION 'Only administrators can change agency approved_at';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_agency_admin_fields_trigger ON public.agencies;
CREATE TRIGGER protect_agency_admin_fields_trigger
  BEFORE UPDATE ON public.agencies
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_agency_admin_fields();

-- ============================================================================
-- PHASE 2: Last-Admin Safeguard on user_roles
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_last_admin_removal()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  remaining_admins integer;
BEGIN
  IF OLD.role = 'admin'::public.app_role THEN
    IF TG_OP = 'DELETE' OR (TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM 'admin'::public.app_role) THEN
      SELECT count(*) INTO remaining_admins
      FROM public.user_roles
      WHERE role = 'admin'::public.app_role
        AND id <> OLD.id;

      IF remaining_admins = 0 THEN
        RAISE EXCEPTION 'Cannot remove or demote the last active administrator';
      END IF;
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_last_admin_removal_trigger ON public.user_roles;
CREATE TRIGGER prevent_last_admin_removal_trigger
  BEFORE DELETE OR UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_last_admin_removal();

COMMIT;
