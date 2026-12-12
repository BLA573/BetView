# BetView Remediation Plan

## Purpose

Bring BetView’s data model, authorization rules, user journeys, and deployment model into agreement. Fix correctness and data-retention issues before UI polish. This plan is for implementation handoff; it does not assume the checked-in migrations match the live Supabase database.

## Current architecture and constraints

- The active frontend is a Vite/React single-page app. It uses the Supabase browser client directly for authentication, database queries, and storage.
- Supabase Row Level Security (RLS) is the actual authorization boundary for those direct browser requests. UI route guards are not data access controls.
- A separate Express cookie-auth implementation exists under `server/`, but the inspected frontend does not call it and the checked-in Vercel configuration is for static hosting.
- The UI and generated Supabase types refer to columns/tables not present in all checked-in migrations, including property/inquiry statuses, blocked profiles, reports, and activity logs. The live schema is unknown and must be inspected before any migration is authored or applied.
- Public browsing does not filter by approval status. Listing deletion can cascade to inquiries. “Block user” is not enforced by the shown auth/RLS flows. “Book Visit” reports success without persisting a booking.

## Phase 0 — Verify the deployed baseline

### Work

1. Identify the production and staging Supabase project references, Vercel project/environment configuration, auth redirect allow-list, deployed frontend revision, and whether the Express service is deployed or receives traffic. Never print, commit, or paste secret values into the plan or logs.
2. Use read-only inspection to compare the live database with every checked-in migration and generated type. Inspect:
   - Tables, columns, types, nullability, defaults, indexes, constraints, foreign keys, and delete actions.
   - Migration history, triggers, functions, grants, RLS enablement and policies.
   - Storage buckets and object policies.
   - Existing status values, null/unknown values, property-to-inquiry references, and current row counts.
3. Verify backup/PITR availability and document the restore procedure. Capture pre-change counts and status distributions for properties, profiles, inquiries, reports, and activity logs.
4. Run the existing test, lint, type-check/build tasks and record baseline failures. Reproduce the key journeys in staging where available.

### Gate

Do not author or apply database changes until the target project, schema drift, data semantics, and recovery path are documented. Do not blindly replay or edit historical migrations. If live schema differs, prepare a reviewed forward-only reconciliation migration based on observed state.

### Exit criteria

- Written inventory of deployed environments and whether the Express server is live.
- Schema and migration comparison completed without exposing credentials.
- Backup/restore path verified or a clear blocker documented.
- Baseline tests/build and key flow results recorded.

## Phase 1 — Define the business rules and restore schema as source of truth

### Decisions to confirm

Use these defaults unless product requirements say otherwise:

1. **Listing publication:** only `approved` listings are public. Treat `pending`, `rejected`, null, and unknown statuses as unpublished until explicitly reviewed. Keep availability separate from moderation status.
2. **Listing removal:** archive/unpublish by default. Preserve inquiries and contact history. Any hard-delete path must be explicit and must not silently cascade lead history.
3. **Visits:** a user submits a visit request; it is `pending` until an agent confirms. A success message means “request received,” not “visit booked.” Use property-local time and define availability, cancellation, and notification rules before claiming a confirmed appointment.
4. **Blocked users:** blocked accounts cannot perform protected writes such as inquiries, saves, or other user actions. Confirm whether blocking also requires immediate session revocation. Public read access can remain available unless product policy says otherwise.
5. **Authentication topology:** recommended default is to retain the existing direct Supabase frontend flow with strict RLS, because that is what the active UI uses. Confirm whether Express is actually deployed before decommissioning it. Do not partially migrate between the two models.
6. **Favorites and reports:** confirm whether favorites should sync across devices and whether users should be able to submit reports in this product.

### Work

1. Based on Phase 0, add forward-only migrations for confirmed missing columns, tables, policies, indexes, and constraints. Potential gaps to resolve include `properties.status`, `inquiries.status`, `profiles.is_blocked`, `reports`, and `activity_logs`.
2. Define allowed status values and transitions, defaults for new records, and a conservative backfill for existing records. Do not silently mark unknown/null listing states approved. Produce counts for each mapping and get operator approval before applying ambiguous backfills.
3. Change property/inquiry retention behavior. Prefer a soft archive field or archived status. If hard deletion is still required, preserve an inquiry’s context with an appropriate nullable reference and property snapshot or a documented retention/anonymization policy. Never rely on an unreviewed cascade for lead data.
4. Add database constraints for allowed status values and valid data ranges where appropriate. Add indexes for status/order/filter queries and inquiry references where supported by observed workload.
5. Regenerate `src/integrations/supabase/types.ts` from the reconciled schema. Add a repeatable type-generation/drift check to CI or the documented migration workflow.

### Exit criteria

- Clean local database creation from checked-in migrations.
- Staging upgrade succeeds against a sanitized copy matching observed schema.
- Generated types match the migrated schema and compile.
- No destructive data loss; inquiries remain interpretable after listing archive/removal.

## Phase 2 — Enforce moderation, blocking, and admin rules at the data boundary

### Work

1. Update RLS so anonymous and ordinary users can read only publicly approved listings. Admins retain access to all statuses for moderation.
2. Add matching defense-in-depth filters to all public queries, including:
   - `src/components/landing/BrowseSection.tsx`
   - `src/components/landing/DemoSection.tsx`
   - Any other public property or featured-listing selectors found during implementation.
3. Enforce blocked-account restrictions in RLS or a trusted database/API boundary. Do not rely solely on disabling buttons or redirecting in the frontend. Use the authenticated identity (`auth.uid()`), not caller-supplied user IDs, when determining blocked state.
4. Review profile policies. Limit public profile reads to fields that are intentionally public. Restrict self-updates to self-service fields; prevent an account from changing administrative fields such as its own block state.
5. Review role grants and all admin mutations (property status, user roles, block state, inquiries, reports, activity logs, storage). Add a safeguard against an admin removing the last active admin role.
6. Decide whether blocking applies immediately to existing sessions or on the next request. Implement and document the chosen revocation behavior.

### Exit criteria

- Direct REST/PostgREST requests cannot read unpublished listings or perform admin writes as an ordinary user.
- A blocked user cannot perform the prohibited writes on a fresh request.
- Admin moderation still works, including access to pending/rejected listings.
- An admin cannot remove the last administrator through the UI; database authorization remains correct even if the UI is bypassed.

## Phase 3 — Repair lead retention, inquiry handling, and visit requests

### Work

1. Change ordinary admin listing removal to archive/unpublish and make confirmation text explain that inquiries are retained. Keep hard deletion separate and policy-controlled if it is necessary at all.
2. Replace the toast-only “Book Visit” action in `src/components/browse/PropertyModal.tsx` with a persisted request flow. Decide whether to add a dedicated viewing-request table or model it as an inquiry type. The record should include the property, requested date/time, contact information, owner/status, and timestamps needed by the admin workflow.
3. Add an admin view for visit requests or integrate them into the inquiry inbox with clear filtering and lifecycle states. Send email notifications only after the request has been persisted; a notification failure must not erase the request.
4. Make contact and visit forms validate trimmed values and enforce field limits. Provide pending, success, and actionable error feedback; prevent accidental duplicate submissions and handle properties archived while a form is open.
5. Decide how landing demo requests relate to property-contact inquiries. Recommended default: persist leads in the application’s admin-visible workflow and use EmailJS or another notification channel as a notification mechanism, not as the only record of the request. If direct EmailJS remains, configure domain restrictions, quotas, and abuse monitoring.
6. If account-synced favorites are required, connect the UI to `saved_properties` and define behavior for anonymous users, sign-in, duplicate saves, and removed listings. Otherwise document local-only persistence and handle storage failures gracefully.

### Exit criteria

- Archiving does not remove inquiry history.
- Valid visit requests persist exactly once and are visible to administrators.
- Invalid or past dates are rejected according to the approved policy.
- Confirmation copy matches the actual state (`request received` versus `confirmed`).
- Notification failures are visible/retriable without losing the stored lead.

## Phase 4 — Fix navigation, share links, sorting, and auth return context

### Work

1. Make `/browse?property=<id>` open the matching property after the public property query completes. Handle malformed IDs and properties that are no longer public with a safe unavailable/not-found state. Keep URL and modal state synchronized so refresh, back, and forward work. Use router navigation and `URLSearchParams` rather than hand-built query strings.
2. Make share handling check clipboard support and catch permission failures. Only show “copied” after the copy succeeds; otherwise show a selectable fallback URL or actionable error. Add an accessible announcement.
3. Preserve the intended internal destination through sign-in/sign-up, especially for contact-agent flows and protected admin routes. Validate return paths as same-origin internal paths and reject external/protocol-relative destinations. Do not redirect before auth/admin loading has completed. Keep password reset separate and verify the deployed redirect allow-list.
4. Fix newest sorting in `src/components/landing/BrowseSection.tsx`: data is fetched `created_at DESC` and then reversed in the `newest` path. Preserve or explicitly compare timestamps and define deterministic tie handling.
5. Normalize location data and filter behavior. Prefer structured city fields/selects over arbitrary free text if the product can migrate; otherwise include an `Other` option and handle common spelling/format variants.

### Exit criteria

- Shared listing URLs open the intended public listing and browser history behaves correctly.
- Unavailable listings are handled without exposing private/unpublished data.
- Login/signup returns to the intended safe destination; unsafe external return URLs are rejected.
- Newest order is actually newest first, with tests for ties.
- City values are consistently filterable.

## Phase 5 — Make loading, error, and accessibility behavior consistent

### Work

1. Standardize loading, error-with-retry, empty, and success states across browse and admin pages. A failed query must not masquerade as zero results or zero counts. Prioritize `BrowseSection`, `src/pages/admin/AdminOverview.tsx`, `AdminUsers`, listing edit, inquiry, report, and activity views.
2. Use the already configured TanStack Query consistently for cache, revalidation, retries, and mutation lifecycle, or establish one consistent pattern if local state is retained. Prevent stale requests from overwriting newer state; disable duplicate mutations while pending.
3. Add visible, accessible field labels and associated errors; accessible names for icon-only controls; programmatic selected states such as `aria-pressed`; keyboard-operable menus and cards; live announcements for results and submission status; and visible focus states.
4. Respect `prefers-reduced-motion` in global and landing animations. Check dialogs, compare UI, and admin tables at phone widths; provide a stacked/card alternative where horizontal tables impede essential actions.
5. Ensure storage/image upload controls are keyboard-operable, show upload progress/errors, apply file type/size limits, and define cleanup for orphaned storage objects.

### Exit criteria

- Query failure is distinguishable from a valid empty result and has a retry path.
- Admin users can tell whether a mutation succeeded or failed and cannot accidentally double-submit it.
- Main journeys work by keyboard and have accessible control names, labels, and errors.
- Browse, detail, auth, and admin flows remain operable at narrow phone widths.

## Phase 6 — Align deployment, test, and roll out safely

### Architecture and deployment

1. Confirm whether the Express API is deployed. If not, keep direct Supabase as the canonical model and decommission the unused auth surface only in a separately reviewed change. If Express is live or intended, decide on one auth model and migrate atomically; document how frontend requests, sessions, cookies, CORS, CSRF protections, and database identity work together.
2. Align Vite ports, Express port if retained, frontend origin, Vercel routing, Supabase URLs, auth callbacks, reset links, and cookie settings. The current Vite and server-origin defaults differ. Verify hard refresh on `/browse`, `/auth`, `/reset-password`, and admin deep routes.
3. Keep service-role credentials server-side only. Use staging credentials for preview deployments and confirm no service-role value enters the client build.

### Test strategy

- **Unit:** property mapping, status visibility, sort order/ties, location normalization, form validation, deep-link parsing, and return-path validation.
- **Component:** browse loading/error/empty/results; unpublished rows hidden; URL-driven property modal; clipboard failure; contact/visit submission states; admin mutation feedback; keyboard interactions.
- **Database/RLS integration:** isolated local Supabase or staging fixtures for anonymous, ordinary, blocked, and admin identities; direct API attempts; role changes; storage access; archive/delete retention; visit-request lifecycle.
- **End-to-end smoke:** anonymous browse and shared link; login-return; admin moderation; blocked-user enforcement; contact and visit request; archive preserving leads; password reset; SPA deep-route refresh.
- **CI:** lint, type-check/build, unit/component tests, migration validation, generated-type drift check, and RLS integration tests. Expand the current small test suite alongside each phase rather than postponing coverage.

### Rollout sequence

1. Staging backup/snapshot and baseline counts.
2. Apply the reviewed migration to staging; verify schema, backfill counts, RLS, types, and inquiry retention.
3. Deploy compatible frontend changes to staging and run the full smoke suite with each role.
4. Review results and recovery plan. For production, reconfirm backup/PITR, then apply the migration and deploy compatible frontend code in the planned order.
5. Compare post-deploy counts/status distributions and run production smoke checks without destructive test data.
6. Prefer forward fixes for additive schema changes. Revert frontend code separately if needed; do not assume a database rollback is safe after writes. Restore from backup/PITR only under the documented recovery procedure.

### Final release criteria

- Production schema is reproducible from the repository’s migrations.
- RLS tests pass for anonymous, ordinary, blocked, and admin identities.
- Public listing moderation and blocked-account semantics match the agreed policy.
- Inquiry history survives listing archive/removal.
- Visit and demo leads are persisted and visible in the intended admin workflow.
- Auth, password recovery, deep links, and deployment redirects work in the deployed environment.
- Build, tests, accessibility checks, and operational recovery steps are documented and pass.

## Primary implementation areas

- `supabase/migrations/`
- `src/integrations/supabase/types.ts`
- `src/integrations/supabase/client.ts`
- `src/contexts/AuthContext.tsx`
- `src/components/auth/AdminRouteGuard.tsx`
- `src/components/landing/BrowseSection.tsx`
- `src/components/landing/DemoSection.tsx`
- `src/components/landing/BookingForm.tsx`
- `src/components/browse/PropertyModal.tsx`
- `src/components/browse/ContactAgentModal.tsx`
- `src/pages/Auth.tsx`
- `src/pages/admin/AdminUsers.tsx`
- `src/pages/admin/AdminListings.tsx`
- `src/pages/admin/AdminOverview.tsx`
- `server/src/` if the Express service is confirmed as part of the chosen production architecture

## Handoff notes

- Treat all live-database findings as unknown until Phase 0 is complete.
- Do not expose or commit credentials while inspecting environments.
- Keep schema changes additive and forward-only unless an explicit reviewed data migration is required.
- Resolve the product decisions in Phase 1 before implementing dependent behavior.
- This plan describes proposed work; no code or database changes have been made as part of writing it.
