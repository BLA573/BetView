\set ON_ERROR_STOP on
\pset pager off
\pset null '(null)'

BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '30s';
SET LOCAL lock_timeout = '2s';
SET LOCAL search_path = pg_catalog;

\echo === Snapshot ===
SELECT transaction_timestamp() AS captured_at, current_database() AS database_name,
       current_user AS audit_role, current_setting('server_version') AS server_version,
       current_setting('transaction_read_only') AS read_only;

\echo === Applied migration versions ===
WITH migration_history AS (
  SELECT namespace.oid AS schema_id, relation.oid AS relation_id
  FROM (VALUES ('supabase_migrations', 'schema_migrations')) AS target(schema_name, table_name)
  LEFT JOIN pg_namespace AS namespace ON namespace.nspname = target.schema_name
  LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = target.table_name
)
SELECT CASE
  WHEN relation_id IS NULL
    THEN 'SELECT ''migration history table not present'' AS audit_note'
  WHEN has_schema_privilege(schema_id, 'USAGE') AND has_table_privilege(relation_id, 'SELECT')
    AND NOT row_security_active(relation_id)
    THEN 'SELECT version FROM supabase_migrations.schema_migrations ORDER BY version'
  ELSE 'SELECT ''migration history not fully visible to audit role'' AS audit_note'
END FROM migration_history \gexec

\echo === Relations, owners, and row security ===
SELECT namespace.nspname AS schema_name, relation.relname, relation.relkind,
       pg_get_userbyid(relation.relowner) AS owner, relation.relrowsecurity AS rls_enabled,
       relation.relforcerowsecurity AS rls_forced
FROM pg_class AS relation
JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
WHERE namespace.nspname IN ('public', 'storage') AND relation.relkind IN ('r', 'p', 'v', 'm', 'f')
ORDER BY 1, 2;

\echo === Columns ===
SELECT namespace.nspname AS schema_name, relation.relname, attribute.attname,
       format_type(attribute.atttypid, attribute.atttypmod) AS data_type,
       attribute.attnotnull AS not_null, attribute.attidentity AS identity_kind,
       attribute.attgenerated AS generated_kind, pg_get_expr(default_value.adbin, default_value.adrelid) AS default_expression
FROM pg_attribute AS attribute
JOIN pg_class AS relation ON relation.oid = attribute.attrelid
JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
LEFT JOIN pg_attrdef AS default_value ON default_value.adrelid = relation.oid AND default_value.adnum = attribute.attnum
WHERE namespace.nspname IN ('public', 'storage') AND relation.relkind IN ('r', 'p', 'v', 'm', 'f')
  AND attribute.attnum > 0 AND NOT attribute.attisdropped
ORDER BY 1, 2, attribute.attnum;

\echo === Enum labels ===
SELECT namespace.nspname AS schema_name, data_type.typname AS enum_type, enum_value.enumlabel
FROM pg_enum AS enum_value
JOIN pg_type AS data_type ON data_type.oid = enum_value.enumtypid
JOIN pg_namespace AS namespace ON namespace.oid = data_type.typnamespace
WHERE namespace.nspname IN ('public', 'storage')
ORDER BY 1, 2, enum_value.enumsortorder;

\echo === Constraints and foreign-key actions ===
SELECT namespace.nspname AS schema_name, relation.relname, con.conname,
       con.convalidated AS validated, pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint AS con
JOIN pg_class AS relation ON relation.oid = con.conrelid
JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
WHERE namespace.nspname IN ('public', 'storage')
ORDER BY 1, 2, 3;

\echo === Indexes ===
SELECT schemaname, tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname IN ('public', 'storage')
ORDER BY 1, 2, 3;

\echo === RLS policies ===
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname IN ('public', 'storage')
ORDER BY 1, 2, 3;

\echo === Triggers ===
SELECT namespace.nspname AS schema_name, relation.relname, trigger.tgname,
       trigger.tgenabled AS enabled, pg_get_triggerdef(trigger.oid) AS definition
FROM pg_trigger AS trigger
JOIN pg_class AS relation ON relation.oid = trigger.tgrelid
JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
WHERE NOT trigger.tgisinternal
  AND (namespace.nspname IN ('public', 'storage') OR (namespace.nspname = 'auth' AND relation.relname = 'users'))
ORDER BY 1, 2, 3;

\echo === Routines (body fingerprint only) ===
SELECT namespace.nspname AS schema_name, routine.proname, pg_get_function_identity_arguments(routine.oid) AS arguments,
       pg_get_function_result(routine.oid) AS result, pg_get_userbyid(routine.proowner) AS owner,
       routine.prosecdef AS security_definer, routine.provolatile AS volatility,
       (SELECT setting FROM unnest(routine.proconfig) AS config(setting) WHERE setting LIKE 'search_path=%') AS search_path,
       md5(pg_get_functiondef(routine.oid)) AS definition_fingerprint,
       coalesce(routine.proacl, acldefault('f', routine.proowner)) AS execute_acl
FROM pg_proc AS routine
JOIN pg_namespace AS namespace ON namespace.oid = routine.pronamespace
WHERE namespace.nspname IN ('public', 'storage') AND routine.prokind IN ('f', 'p', 'w')
ORDER BY 1, 2, 3;

\echo === Schema and relation grants ===
SELECT nspname AS schema_name, coalesce(nspacl, acldefault('n', nspowner)) AS schema_acl
FROM pg_namespace
WHERE nspname IN ('public', 'storage')
ORDER BY 1;

SELECT namespace.nspname AS schema_name, relation.relname,
       coalesce(relation.relacl, acldefault('r', relation.relowner)) AS relation_acl
FROM pg_class AS relation
JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
WHERE namespace.nspname IN ('public', 'storage') AND relation.relkind IN ('r', 'p', 'v', 'm', 'f')
ORDER BY 1, 2;

SELECT namespace.nspname AS schema_name, relation.relname, attribute.attname, attribute.attacl AS column_acl
FROM pg_attribute AS attribute
JOIN pg_class AS relation ON relation.oid = attribute.attrelid
JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
WHERE namespace.nspname IN ('public', 'storage') AND attribute.attnum > 0
  AND NOT attribute.attisdropped AND attribute.attacl IS NOT NULL
ORDER BY 1, 2, 3;

\echo === Storage buckets ===
WITH buckets AS (
  SELECT namespace.oid AS schema_id, relation.oid AS relation_id
  FROM (VALUES ('storage', 'buckets')) AS target(schema_name, table_name)
  LEFT JOIN pg_namespace AS namespace ON namespace.nspname = target.schema_name
  LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = target.table_name
)
SELECT CASE
  WHEN relation_id IS NULL
    THEN 'SELECT ''storage buckets table not present'' AS audit_note'
  WHEN has_schema_privilege(schema_id, 'USAGE') AND has_table_privilege(relation_id, 'SELECT')
    AND NOT row_security_active(relation_id)
    THEN 'SELECT id, public, file_size_limit, allowed_mime_types FROM storage.buckets ORDER BY id'
  ELSE 'SELECT ''storage bucket inventory not fully visible to audit role'' AS audit_note'
END FROM buckets \gexec

\echo === Exact row counts ===
WITH targets(table_name) AS (VALUES ('properties'), ('profiles'), ('inquiries'), ('reports'),
  ('activity_logs'), ('saved_properties'), ('visit_requests'), ('demo_requests'), ('scan_requests'), ('platform_settings'))
SELECT CASE
  WHEN relation.oid IS NULL THEN format('SELECT %L AS table_name, ''table not present'' AS audit_note', targets.table_name)
  WHEN has_schema_privilege(namespace.oid, 'USAGE') AND has_table_privilege(relation.oid, 'SELECT')
    AND NOT row_security_active(relation.oid)
    THEN format('SELECT %L AS table_name, count(*) AS row_count FROM public.%I', targets.table_name, targets.table_name)
  ELSE format('SELECT %L AS table_name, ''full count not available to audit role'' AS audit_note', targets.table_name)
END
FROM targets
LEFT JOIN pg_namespace AS namespace ON namespace.nspname = 'public'
LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = targets.table_name
  AND relation.relkind IN ('r', 'p')
ORDER BY targets.table_name \gexec

\echo === Status and blocking distributions (unlisted values grouped) ===
WITH targets(table_name, column_name, known_values) AS (VALUES
  ('properties', 'status', ARRAY['approved','pending','rejected','archived']),
  ('inquiries', 'status', ARRAY['new','in_progress','handled']),
  ('reports', 'status', ARRAY['pending','resolved','dismissed']),
  ('visit_requests', 'status', ARRAY['pending','confirmed','cancelled','canceled','declined','rejected','completed']),
  ('profiles', 'is_blocked', ARRAY['true','false']))
SELECT CASE
  WHEN attribute.attname IS NULL THEN format('SELECT %L AS field, ''field not present'' AS audit_note', targets.table_name || '.' || targets.column_name)
  WHEN has_schema_privilege(namespace.oid, 'USAGE') AND has_column_privilege(relation.oid, attribute.attnum, 'SELECT')
    AND NOT row_security_active(relation.oid)
    THEN format($query$
      SELECT %L AS field, CASE WHEN %I IS NULL THEN '<null>'
        WHEN %I::text = ANY (%L::text[]) THEN %I::text ELSE '<other>' END AS bucket, count(*) AS row_count
      FROM public.%I GROUP BY 2 ORDER BY 2
    $query$, targets.table_name || '.' || targets.column_name, targets.column_name, targets.column_name,
      targets.known_values, targets.column_name, targets.table_name)
  ELSE format('SELECT %L AS field, ''distribution not fully visible to audit role'' AS audit_note', targets.table_name || '.' || targets.column_name)
END
FROM targets
LEFT JOIN pg_namespace AS namespace ON namespace.nspname = 'public'
LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = targets.table_name
  AND relation.relkind IN ('r', 'p')
LEFT JOIN pg_attribute AS attribute ON attribute.attrelid = relation.oid AND attribute.attname = targets.column_name
  AND attribute.attnum > 0 AND NOT attribute.attisdropped
ORDER BY targets.table_name, targets.column_name \gexec

\echo === Inquiry-to-property references ===
WITH expected(table_name, column_name) AS (VALUES ('inquiries', 'property_id'), ('properties', 'id')),
access AS (
  SELECT count(attribute.attname) AS columns_present,
         bool_and(has_schema_privilege(namespace.oid, 'USAGE') AND has_column_privilege(relation.oid, attribute.attnum, 'SELECT')
           AND NOT row_security_active(relation.oid)) AS fully_visible
  FROM expected
  LEFT JOIN pg_namespace AS namespace ON namespace.nspname = 'public'
  LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = expected.table_name
    AND relation.relkind IN ('r', 'p')
  LEFT JOIN pg_attribute AS attribute ON attribute.attrelid = relation.oid AND attribute.attname = expected.column_name
    AND attribute.attnum > 0 AND NOT attribute.attisdropped
)
SELECT CASE
  WHEN columns_present <> 2 THEN 'SELECT ''inquiry or property reference field not present'' AS audit_note'
  WHEN NOT fully_visible THEN 'SELECT ''reference counts not fully visible to audit role'' AS audit_note'
  ELSE $query$
    SELECT count(*) AS inquiries_total,
           count(*) FILTER (WHERE inquiry.property_id IS NULL) AS null_property_reference,
           count(*) FILTER (WHERE inquiry.property_id IS NOT NULL AND property.id IS NULL) AS unmatched_property_reference,
           count(*) FILTER (WHERE property.id IS NOT NULL) AS matched_property_reference
    FROM public.inquiries AS inquiry
    LEFT JOIN public.properties AS property ON property.id = inquiry.property_id
  $query$
END FROM access \gexec

ROLLBACK;
