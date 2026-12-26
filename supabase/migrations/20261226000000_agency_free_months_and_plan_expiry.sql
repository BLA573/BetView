-- ============================================================================
-- Agencies: first 4 months free, plan end dates, automatic cut-off
--
--  * Approving an agency starts 4 free months on the Basic plan.
--  * Approving a payment adds 1 month or 1 year.
--  * 7 days after the end date, the agency's listings are hidden from buyers.
--    Nothing is deleted. They come back when a payment is approved.
--  * Basic allows 5 approved listings, Pro 15, Enterprise has no limit.
--  * plan_ends_at = NULL means "no end date" (never hidden).
--
-- Safe to run twice. No existing policy, trigger or function is replaced.
-- ============================================================================

BEGIN;

-- 1. New columns -------------------------------------------------------------

ALTER TABLE public.agencies
  ADD COLUMN IF NOT EXISTS plan_ends_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS plan_is_trial BOOLEAN NOT NULL DEFAULT true;

-- Empty for requests sent before this change; those count as monthly.
ALTER TABLE public.plan_purchase_requests
  ADD COLUMN IF NOT EXISTS billing_cycle TEXT
    CHECK (billing_cycle IN ('monthly', 'yearly'));

-- 2. Only admins may change the dates ----------------------------------------

CREATE OR REPLACE FUNCTION public.protect_agency_plan_dates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'admin'::public.app_role)
     AND (NEW.plan_ends_at IS DISTINCT FROM OLD.plan_ends_at
          OR NEW.plan_is_trial IS DISTINCT FROM OLD.plan_is_trial) THEN
    RAISE EXCEPTION 'Only administrators can change agency plan dates';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_agency_plan_dates_trigger ON public.agencies;
CREATE TRIGGER protect_agency_plan_dates_trigger
  BEFORE UPDATE ON public.agencies
  FOR EACH ROW EXECUTE FUNCTION public.protect_agency_plan_dates();

-- 3. First approval starts the 4 free months ----------------------------------
--    approved_at is kept, so suspending and approving again gives no new months.

CREATE OR REPLACE FUNCTION public.start_agency_free_months()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND NEW.approved_at IS NULL THEN
    NEW.approved_at := now();
    IF NEW.plan_ends_at IS NULL THEN
      NEW.plan_ends_at := now() + INTERVAL '4 months';
      NEW.plan_is_trial := true;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Runs after the "protect_..." triggers (triggers fire in name order).
DROP TRIGGER IF EXISTS start_agency_free_months_trigger ON public.agencies;
CREATE TRIGGER start_agency_free_months_trigger
  BEFORE INSERT OR UPDATE OF status ON public.agencies
  FOR EACH ROW EXECUTE FUNCTION public.start_agency_free_months();

-- 4. Approve a payment: plan, end date and request change together ------------

CREATE OR REPLACE FUNCTION public.approve_plan_request(_request_id UUID)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _req public.plan_purchase_requests%ROWTYPE;
  _agency public.agencies%ROWTYPE;
  _start TIMESTAMPTZ := now();
  _ends TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only administrators can approve plan requests';
  END IF;

  -- The lock stops a double click from adding the time twice.
  SELECT * INTO _req FROM public.plan_purchase_requests WHERE id = _request_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Plan request not found';
  END IF;
  IF _req.status <> 'pending_approval' THEN
    RAISE EXCEPTION 'This request was already reviewed';
  END IF;
  IF _req.plan_name NOT IN ('basic', 'pro', 'enterprise') THEN
    RAISE EXCEPTION 'Unknown plan: %', _req.plan_name;
  END IF;

  SELECT * INTO _agency FROM public.agencies WHERE id = _req.agency_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Agency not found';
  END IF;

  -- Time left is kept, except free Basic time when moving to Pro or Enterprise.
  IF _agency.plan_ends_at > now()
     AND NOT (_agency.plan_is_trial AND _req.plan_name <> 'basic') THEN
    _start := _agency.plan_ends_at;
  END IF;
  _ends := _start + CASE WHEN _req.billing_cycle = 'yearly' THEN INTERVAL '1 year' ELSE INTERVAL '1 month' END;

  UPDATE public.agencies
  SET plan_tier = _req.plan_name, plan_ends_at = _ends, plan_is_trial = false
  WHERE id = _agency.id;

  UPDATE public.plan_purchase_requests SET status = 'approved' WHERE id = _req.id;

  RETURN _ends;
END;
$$;

REVOKE ALL ON FUNCTION public.approve_plan_request(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_plan_request(UUID) TO authenticated;

-- 5. Hide listings 7 days after the end date ----------------------------------
--    Checked on every read, so no scheduled job is needed.

CREATE OR REPLACE FUNCTION public.agency_plan_expired(_agency_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.agencies
    WHERE id = _agency_id AND plan_ends_at + INTERVAL '7 days' <= now()
  )
$$;

GRANT EXECUTE ON FUNCTION public.agency_plan_expired(UUID) TO anon, authenticated;

-- RESTRICTIVE: applied on top of the existing "who can view" rules.
DROP POLICY IF EXISTS "Hide listings of expired agencies" ON public.properties;
CREATE POLICY "Hide listings of expired agencies"
  ON public.properties
  AS RESTRICTIVE
  FOR SELECT
  TO public
  USING (
    NOT public.agency_plan_expired(agency_id)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
    OR agency_id = public.get_user_agency_id(auth.uid())
  );

-- 6. Listing limits ------------------------------------------------------------
--    Counts approved listings only. Checked when a listing becomes approved or
--    moves to another agency, so listings already online are never removed and
--    can still be edited, even above the limit.

CREATE OR REPLACE FUNCTION public.enforce_listing_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _plan TEXT;
  _limit INTEGER;
  _used INTEGER;
BEGIN
  IF NEW.status IS DISTINCT FROM 'approved' OR NEW.agency_id IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'approved' AND NEW.agency_id IS NOT DISTINCT FROM OLD.agency_id THEN
    RETURN NEW;
  END IF;

  -- The lock stops two listings approved at the same moment from both taking the last place.
  SELECT plan_tier INTO _plan FROM public.agencies WHERE id = NEW.agency_id FOR NO KEY UPDATE;
  _limit := CASE _plan WHEN 'basic' THEN 5 WHEN 'pro' THEN 15 END;
  IF _limit IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT count(*) INTO _used
  FROM public.properties
  WHERE agency_id = NEW.agency_id AND status = 'approved' AND id <> NEW.id;

  IF _used >= _limit THEN
    RAISE EXCEPTION 'This agency already has % active listings. The % plan allows %. Archive one or upgrade the plan first.',
      _used, initcap(_plan), _limit;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_property_listing_limit ON public.properties;
CREATE TRIGGER enforce_property_listing_limit
  BEFORE INSERT OR UPDATE OF status, agency_id ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.enforce_listing_limit();

-- 7. Agencies that are already approved get their 4 months from today ---------
--    Only on the first run, while no agency has an end date yet.

UPDATE public.agencies
SET approved_at = COALESCE(approved_at, now()),
    plan_ends_at = now() + INTERVAL '4 months',
    plan_is_trial = (plan_tier = 'basic')
WHERE status = 'approved'
  AND NOT EXISTS (SELECT 1 FROM public.agencies WHERE plan_ends_at IS NOT NULL);

COMMIT;
