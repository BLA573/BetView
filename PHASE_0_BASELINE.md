# BetView Phase 0 — Deployment Baseline

**Observed:** 2026-12-06 (Africa/Addis_Ababa). **Status: partial; migration gate remains closed.** This records public deployment checks and local source inspection, not a live database audit. No application code, deployment settings, or database data were changed.

## Deployment Inventory

| Surface | Verified baseline | Still to confirm |
| --- | --- | --- |
| Local checkout and GitHub `main` | Both point to `ee788d92f66858efdbb1c7b11de1c0f18c28e188`. The checkout's `supabase/config.toml` names project `okovhkpjshyqayajcvrs`. | The purpose and ownership of that Supabase project; do not assume it is staging. |
| Production site | `bet-view.vercel.app` serves `/assets/index-DYA3ZmCE.js`, which references `nkqtvyncebqxcndhlauf.supabase.co`, **not** the checkout's project. | Confirm the project ownership, alias-to-deployment mapping, and environment variable scopes in Vercel and Supabase. |
| GitHub Production deployment | The latest successful record was `5389954402` (2026-07-10), for `0d7f78852a8ff8b525fedac2eb2c7f32640d35e1`. GitHub's `Featchers` branch points to that exact commit; the deployment record names the SHA, not a branch. Its immutable Vercel URL returned `302`. GitHub's comparison reported no common ancestor with `main`. | Confirm which revision the live alias serves and which branch Vercel and the project owner intend to maintain. |
| Preview and staging | GitHub lists `Production` and `Preview`. The recorded Preview `4967956242` for `ee788d92` returned `404` at its deployment URL during this check. | No working staging host, staging project, or staging test accounts were verified. A Preview label alone does not establish database isolation. |
| Express | Local source exposes `/api/health` and `/api/auth/*`, but the local UI calls Supabase directly. The recorded Production tree contains no `server/src/`. On the public alias, `/api/health` returned the same HTML as `/`, not Express JSON. | A standalone Express deployment or traffic remains unverified. Check hosting inventory and logs before decommissioning it. |
| Auth redirects | Local signup constructs `/auth` and password recovery constructs `/reset-password` from the current origin. Local Vite defaults to port `8080`; the Express origin and callback default to port `5173`, with Express on port `8787`. | Supabase Site URL, redirect allow-list, email callbacks, and actual enabled sign-in flows in each environment. |

## Schema Evidence

The checkout contains three migrations. All three have matching Git blob hashes at the recorded Production revision:

| Version | Checked-in behavior |
| --- | --- |
| `20260402183334` | Creates profiles, roles, properties, saved properties, inquiries, and `property-images`; sets up RLS, role and signup functions, and update triggers. Property and user foreign keys on inquiries use `ON DELETE CASCADE`. Property and profile reads have permissive policies in this migration. |
| `20260411194000` | Adds the `platform_settings` singleton, RLS policies and a timestamp trigger. |
| `20260412091500` | Adds demo source and featured-property settings with `ON DELETE SET NULL` on the featured-property reference. |

The recorded Production tree has **13 additional migrations** not in this checkout: `20260425100000`, `20260425103000`, `20260425110000`, `20260425120000`, `20260425133000`, `20260425134500`, `20260425140000`, `20260425143000`, `20260426103000`, `20260426121500`, `20260427101000`, `20260427113000`, and `20260504103500`. They cover agencies and roles, buyer and featured-listing features, policy changes, scan requests, indexes, and visit and checkout notifications. This is a source-tree comparison; it does not identify which migrations ran on either project.

Local generated types include `properties.status`, `inquiries.status`, `profiles.is_blocked`, `reports`, and `activity_logs`, which the three local migrations do not define. The generated types at the recorded Production revision differ and include `visit_requests` plus agency, plan, payment, scan, and subscription tables. Generated types do not prove the objects exist in the live database or that the flows are operational.

Local code inspection confirms the original plan's concerns on this checkout: browse fetches without a moderation-status filter and reverses descending creation order for newest; demo property queries do not filter by approval; listing removal issues a hard delete; visit booking displays a success toast without a write; and demo requests send directly to EmailJS. Do not treat those findings as confirmed defects in the separately deployed revision.

## Baseline Checks

| Check | Result |
| --- | --- |
| `npm run test` | Pass: one placeholder test; no journey coverage. The tracked Vitest cache was restored afterward. |
| `npm run lint` | Exit 0: 11 warnings, no errors (8 Fast Refresh, 3 hook dependency warnings). |
| `node_modules/.bin/tsc --noEmit --project tsconfig.app.json` and `node_modules/.bin/tsc --noEmit --project tsconfig.node.json` | Both pass. |
| `npm run build -- --outDir <temporary-directory>` | Pass without a local Supabase environment. Warnings for stale Browserslist data and a 913 kB minified chunk. Build success does not validate runtime configuration. |
| Public production HTTP | `/`, `/browse`, `/auth`, `/forgot-password`, `/reset-password`, and `/admin/listings` returned `200` HTML. `/`, `/browse`, `/admin/listings`, and `/api/health` had identical response bodies. |
| Anonymous production Chromium | `/browse`, `/auth`, and `/admin/listings` rendered the sign-in screen. `/forgot-password` and `/reset-password` rendered their respective screens. No credentials, emails, inquiries, or bookings were submitted. Confirm whether sign-in for browse is intentional before changing this behavior. |
| Staging and authenticated journeys | Not run: no verified staging URL, isolated backend, or test accounts. Shared listings, sign-in return, password reset end to end, moderation, block enforcement, and lead retention/persistence remain unverified. |

## Read-Only Database Handoff

Run [`supabase/phase0-audit.sql`](supabase/phase0-audit.sql) outside the migration workflow, once per owner-confirmed project. In Vercel, first confirm the live alias, deployment SHA, production branch, and the Preview project reference. In Supabase, verify that the database connection belongs to that exact project. Configure an approved libpq service with TLS and provide credentials through the local password file or an interactive password prompt; do not paste a connection string, token, or password into chat, shell arguments, or repository files.

```sh
umask 077
rtk proxy psql -X --dbname='service=betview-production-audit' \
  --file=supabase/phase0-audit.sql > /tmp/betview-production-phase0.txt
```

Use a separate service and output file for staging. Record the confirmed project reference alongside each report: a PostgreSQL database name such as `postgres` does not identify the Supabase project. Use an owner-approved connection with enough visibility for exact counts; the script marks absent objects and access/RLS-limited results rather than treating them as zero. It runs one read-only snapshot, returns schema metadata and aggregate counts, and groups unrecognized status values without printing them. Review the report before sharing it: definitions, policy predicates, defaults, and identifiers can still contain sensitive literals. Keep raw reports private and outside version control. Routine definitions are fingerprinted, not exported; review the function bodies separately in an approved environment if needed for reconciliation. Generated types, auth redirect settings, and backup/PITR are separate checks; the query does not verify them.

## Access and Recovery Blockers

1. Confirm the canonical Vercel production alias, deployment SHA, and source branch. Confirm the Vercel Preview/staging environment and its Supabase reference independently. Record configuration names and public references, not values that grant access.
2. With authorized read-only access (or sanitized owner exports), capture each target's migration history, schema and generated types, columns/defaults/nullability, enums, indexes, constraints and foreign-key delete actions, functions and triggers, grants, RLS and policies, and storage buckets/policies. Compare them with the confirmed source revision. If migration history is missing, record that separately from a migration being unapplied.
3. Capture aggregate counts for properties, profiles, inquiries, reports, and activity logs, plus detected visit/lead tables. Record status distributions including `NULL` and unexpected values, profile blocking distribution if supported, and aggregate inquiry/property reference counts. Use one consistent read-only snapshot per environment; do not export names, emails, phones, or lead contents.
4. Verify backup or PITR availability and retention for each target. Record the most recent usable recovery point, operator and permissions, expected downtime/data-loss window, and what the recovery path covers, including storage objects. Validate the documented procedure in an isolated non-production project before any production migration. Backup status and restore readiness are currently unknown.

**Gate:** Keep Phase 1 database work on hold until the owner confirms the target environments and canonical source, the live schema and data semantics are reconciled with that source, and the recovery path is verified. Do not replay local migrations or switch the repository's Supabase reference based solely on the live bundle.
