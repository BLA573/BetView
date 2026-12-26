# Supabase changes: 4 free months, automatic cut-off and listing limits

Nothing here has been run on the live database yet.

## What changes

| Where | Change |
|---|---|
| `agencies` table | New column `plan_ends_at`: when the plan ends. Empty means no end date. |
| `agencies` table | New column `plan_is_trial`: yes for free months, no for a paid plan. |
| `plan_purchase_requests` table | New column `billing_cycle`: monthly or yearly. |
| Approving an agency | The first approval starts 4 free months. Suspending and approving again gives no new months. |
| Approving a payment | New function `approve_plan_request`: adds 1 month or 1 year. Admins only. |
| Agency accounts | Agencies cannot change their own end date. |
| `properties` table | New rule: listings are hidden from buyers 7 days after the end date. Nothing is deleted. |
| Listing limits | Basic allows 5 approved listings, Pro 15, Enterprise has no limit. Going over shows an error in Admin. Listings already online stay, even above the limit. |
| Agencies approved today | They get 4 months from the day you run this. |

If an agency pays early, it keeps the time it has left. The exception is moving from the free
months to Pro or Enterprise: the paid plan starts that day and replaces the free time.

## Steps, in this order

### 1. Check first (changes nothing)

Supabase → SQL Editor → New query. Paste this and press Run:

```sql
select
  to_regprocedure('public.has_role(uuid, public.app_role)') is not null as has_role_ok,
  to_regprocedure('public.get_user_agency_id(uuid)') is not null as agency_id_ok,
  to_regclass('public.plan_purchase_requests') is not null as requests_ok,
  exists (select 1 from information_schema.columns
          where table_schema = 'public' and table_name = 'agencies'
            and column_name = 'approved_at') as approved_at_ok,
  (select relrowsecurity from pg_class where oid = 'public.properties'::regclass) as listing_rules_on;
```

All five must say `true`. If one says `false`, or you get an error, stop there.

Then run this and keep the result. It shows the live rules, including the one for payment proofs:

```sql
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where tablename in ('user_roles','profiles','agencies','visit_requests','plan_purchase_requests')
   or (schemaname = 'storage' and tablename = 'objects')
order by 1, 2;
```

### 2. Make the change

Open `supabase/migrations/20261226000000_agency_free_months_and_plan_expiry.sql`, copy all of it
into a new query and press Run. It all works or nothing changes.

### 3. Check the result

```sql
select name, status, plan_tier, plan_is_trial, plan_ends_at from public.agencies order by name;
```

Every approved agency should show an end date about 4 months away.

### 4. Agencies that should never be hidden

Without this, **your own and demo listings also disappear after 4 months and 7 days**.
Put in the exact name and run it once for each agency:

```sql
update public.agencies set plan_ends_at = null where name = 'EXACT AGENCY NAME';
```

If that agency is yours and also needs more than 5 listings, remove its limit too:

```sql
update public.agencies set plan_tier = 'enterprise' where name = 'EXACT AGENCY NAME';
```

To see who is already at or over a limit:

```sql
select a.name, a.plan_tier, count(*) as active_listings
from public.agencies a join public.properties p on p.agency_id = a.id and p.status = 'approved'
group by a.id having count(*) >= case a.plan_tier when 'basic' then 5 when 'pro' then 15 end;
```

### 5. Put the new site online straight after

The new site needs these columns, so it must go online after step 2, not before.
Don't approve payments between the two: the old Admin page doesn't set an end date.

## Give one agency more time

```sql
update public.agencies
set plan_ends_at = greatest(plan_ends_at, now()) + interval '1 month'
where name = 'EXACT AGENCY NAME';
```

## Undo

Put the old site back online first. Listings become visible again at once. End dates are lost.

```sql
begin;
drop policy if exists "Hide listings of expired agencies" on public.properties;
drop trigger if exists start_agency_free_months_trigger on public.agencies;
drop trigger if exists protect_agency_plan_dates_trigger on public.agencies;
drop trigger if exists enforce_property_listing_limit on public.properties;
drop function if exists public.enforce_listing_limit();
drop function if exists public.approve_plan_request(uuid);
drop function if exists public.agency_plan_expired(uuid);
drop function if exists public.start_agency_free_months();
drop function if exists public.protect_agency_plan_dates();
alter table public.agencies drop column if exists plan_ends_at, drop column if exists plan_is_trial;
alter table public.plan_purchase_requests drop column if exists billing_cycle;
commit;
```

## Good to know

- The end date and "free or paid" can be read by visitors who query the database directly, as the plan name already can.
- If a Pro agency goes back to Basic, its extra listings stay online, but no new ones can be approved until it is under 5.
- Featured listings still don't end by themselves.
