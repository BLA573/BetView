-- BetView Phase 0 Read-Only Audit (Supabase Dashboard SQL Editor Edition)
-- Pure single SELECT query: no writes, no psql meta-commands (\set, \echo, \gexec).
-- Returns one row per audit section with JSONB payload for easy copy/export.

WITH
  snapshot AS (
    SELECT jsonb_build_object(
      'captured_at', transaction_timestamp(),
      'database_name', current_database(),
      'audit_role', current_user,
      'server_version', current_setting('server_version'),
      'read_only', current_setting('transaction_read_only')
    ) AS data
  ),
  migration_check AS (
    SELECT
      namespace.oid AS schema_id,
      relation.oid AS relation_id
    FROM (VALUES ('supabase_migrations', 'schema_migrations')) AS target(schema_name, table_name)
    LEFT JOIN pg_namespace AS namespace ON namespace.nspname = target.schema_name
    LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = target.table_name
  ),
  migrations AS (
    SELECT
      CASE
        WHEN mc.relation_id IS NULL THEN jsonb_build_object('audit_note', 'migration history table not present')
        WHEN has_schema_privilege(mc.schema_id, 'USAGE')
          AND has_table_privilege(mc.relation_id, 'SELECT')
          AND NOT row_security_active(mc.relation_id)
        THEN (
          SELECT coalesce(jsonb_agg(x.version ORDER BY x.version), '[]'::jsonb)
          FROM xmltable(
            '/table/row'
            PASSING query_to_xml(
              'SELECT version FROM supabase_migrations.schema_migrations ORDER BY version',
              false, false, ''
            )
            COLUMNS version text PATH 'version'
          ) AS x
        )
        ELSE jsonb_build_object('audit_note', 'migration history not fully visible to audit role')
      END AS data
    FROM migration_check AS mc
  ),
  relations AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schema_name', namespace.nspname,
      'relname', relation.relname,
      'relkind', relation.relkind,
      'owner', pg_get_userbyid(relation.relowner),
      'rls_enabled', relation.relrowsecurity,
      'rls_forced', relation.relforcerowsecurity
    ) ORDER BY namespace.nspname, relation.relname), '[]'::jsonb) AS data
    FROM pg_class AS relation
    JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
    WHERE namespace.nspname IN ('public', 'storage')
      AND relation.relkind IN ('r', 'p', 'v', 'm', 'f')
  ),
  columns_info AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schema_name', namespace.nspname,
      'relname', relation.relname,
      'attname', attribute.attname,
      'data_type', format_type(attribute.atttypid, attribute.atttypmod),
      'not_null', attribute.attnotnull,
      'identity_kind', attribute.attidentity,
      'generated_kind', attribute.attgenerated,
      'default_expression', pg_get_expr(default_value.adbin, default_value.adrelid)
    ) ORDER BY namespace.nspname, relation.relname, attribute.attnum), '[]'::jsonb) AS data
    FROM pg_attribute AS attribute
    JOIN pg_class AS relation ON relation.oid = attribute.attrelid
    JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
    LEFT JOIN pg_attrdef AS default_value
      ON default_value.adrelid = relation.oid AND default_value.adnum = attribute.attnum
    WHERE namespace.nspname IN ('public', 'storage')
      AND relation.relkind IN ('r', 'p', 'v', 'm', 'f')
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
  ),
  enums AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schema_name', namespace.nspname,
      'enum_type', data_type.typname,
      'enumlabel', enum_value.enumlabel
    ) ORDER BY namespace.nspname, data_type.typname, enum_value.enumsortorder), '[]'::jsonb) AS data
    FROM pg_enum AS enum_value
    JOIN pg_type AS data_type ON data_type.oid = enum_value.enumtypid
    JOIN pg_namespace AS namespace ON namespace.oid = data_type.typnamespace
    WHERE namespace.nspname IN ('public', 'storage')
  ),
  constraints AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schema_name', namespace.nspname,
      'relname', relation.relname,
      'conname', con.conname,
      'validated', con.convalidated,
      'definition', pg_get_constraintdef(con.oid)
    ) ORDER BY namespace.nspname, relation.relname, con.conname), '[]'::jsonb) AS data
    FROM pg_constraint AS con
    JOIN pg_class AS relation ON relation.oid = con.conrelid
    JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
    WHERE namespace.nspname IN ('public', 'storage')
  ),
  indexes AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schemaname', schemaname,
      'tablename', tablename,
      'indexname', indexname,
      'indexdef', indexdef
    ) ORDER BY schemaname, tablename, indexname), '[]'::jsonb) AS data
    FROM pg_indexes
    WHERE schemaname IN ('public', 'storage')
  ),
  rls_policies AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schemaname', schemaname,
      'tablename', tablename,
      'policyname', policyname,
      'permissive', permissive,
      'roles', roles,
      'cmd', cmd,
      'qual', qual,
      'with_check', with_check
    ) ORDER BY schemaname, tablename, policyname), '[]'::jsonb) AS data
    FROM pg_policies
    WHERE schemaname IN ('public', 'storage')
  ),
  triggers AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schema_name', namespace.nspname,
      'relname', relation.relname,
      'tgname', trigger.tgname,
      'enabled', trigger.tgenabled,
      'definition', pg_get_triggerdef(trigger.oid)
    ) ORDER BY namespace.nspname, relation.relname, trigger.tgname), '[]'::jsonb) AS data
    FROM pg_trigger AS trigger
    JOIN pg_class AS relation ON relation.oid = trigger.tgrelid
    JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
    WHERE NOT trigger.tgisinternal
      AND (
        namespace.nspname IN ('public', 'storage')
        OR (namespace.nspname = 'auth' AND relation.relname = 'users')
      )
  ),
  routines AS (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'schema_name', namespace.nspname,
      'proname', routine.proname,
      'arguments', pg_get_function_identity_arguments(routine.oid),
      'result', pg_get_function_result(routine.oid),
      'owner', pg_get_userbyid(routine.proowner),
      'security_definer', routine.prosecdef,
      'volatility', routine.provolatile,
      'search_path', (
        SELECT setting
        FROM unnest(routine.proconfig) AS config(setting)
        WHERE setting LIKE 'search_path=%'
      ),
      'definition_fingerprint', CASE
        WHEN routine.prokind IN ('f', 'p') THEN md5(pg_get_functiondef(routine.oid))
        ELSE NULL
      END,
      'execute_acl', coalesce(routine.proacl, acldefault('f', routine.proowner))::text
    ) ORDER BY namespace.nspname, routine.proname, pg_get_function_identity_arguments(routine.oid)), '[]'::jsonb) AS data
    FROM pg_proc AS routine
    JOIN pg_namespace AS namespace ON namespace.oid = routine.pronamespace
    WHERE namespace.nspname IN ('public', 'storage')
      AND routine.prokind IN ('f', 'p', 'w')
  ),
  grants AS (
    SELECT jsonb_build_object(
      'schemas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'schema_name', nspname,
          'schema_acl', coalesce(nspacl, acldefault('n', nspowner))::text
        ) ORDER BY nspname), '[]'::jsonb)
        FROM pg_namespace
        WHERE nspname IN ('public', 'storage')
      ),
      'relations', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'schema_name', namespace.nspname,
          'relname', relation.relname,
          'relation_acl', coalesce(relation.relacl, acldefault('r', relation.relowner))::text
        ) ORDER BY namespace.nspname, relation.relname), '[]'::jsonb)
        FROM pg_class AS relation
        JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
        WHERE namespace.nspname IN ('public', 'storage')
          AND relation.relkind IN ('r', 'p', 'v', 'm', 'f')
      ),
      'columns', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'schema_name', namespace.nspname,
          'relname', relation.relname,
          'attname', attribute.attname,
          'column_acl', attribute.attacl::text
        ) ORDER BY namespace.nspname, relation.relname, attribute.attname), '[]'::jsonb)
        FROM pg_attribute AS attribute
        JOIN pg_class AS relation ON relation.oid = attribute.attrelid
        JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
        WHERE namespace.nspname IN ('public', 'storage')
          AND attribute.attnum > 0
          AND NOT attribute.attisdropped
          AND attribute.attacl IS NOT NULL
      )
    ) AS data
  ),
  bucket_check AS (
    SELECT
      namespace.oid AS schema_id,
      relation.oid AS relation_id
    FROM (VALUES ('storage', 'buckets')) AS target(schema_name, table_name)
    LEFT JOIN pg_namespace AS namespace ON namespace.nspname = target.schema_name
    LEFT JOIN pg_class AS relation ON relation.relnamespace = namespace.oid AND relation.relname = target.table_name
  ),
  storage_buckets AS (
    SELECT
      CASE
        WHEN bc.relation_id IS NULL THEN jsonb_build_object('audit_note', 'storage buckets table not present')
        WHEN has_schema_privilege(bc.schema_id, 'USAGE')
          AND has_table_privilege(bc.relation_id, 'SELECT')
          AND NOT row_security_active(bc.relation_id)
        THEN (
          SELECT coalesce(jsonb_agg(x.item::jsonb), '[]'::jsonb)
          FROM xmltable(
            '/table/row'
            PASSING query_to_xml(
              'SELECT jsonb_build_object(''id'', id, ''public'', public, ''file_size_limit'', file_size_limit, ''allowed_mime_types'', allowed_mime_types) AS item FROM storage.buckets ORDER BY id',
              false, false, ''
            )
            COLUMNS item text PATH 'item'
          ) AS x
        )
        ELSE jsonb_build_object('audit_note', 'storage bucket inventory not fully visible to audit role')
      END AS data
    FROM bucket_check AS bc
  ),
  row_counts AS (
    SELECT coalesce(jsonb_agg(
      CASE
        WHEN relation.oid IS NULL THEN jsonb_build_object('table_name', targets.table_name, 'audit_note', 'table not present')
        WHEN has_schema_privilege(namespace.oid, 'USAGE')
          AND has_table_privilege(relation.oid, 'SELECT')
          AND NOT row_security_active(relation.oid)
        THEN jsonb_build_object(
          'table_name', targets.table_name,
          'row_count', (
            SELECT x.cnt
            FROM xmltable(
              '/table/row'
              PASSING query_to_xml(
                format('SELECT count(*) AS cnt FROM public.%I', targets.table_name),
                false, false, ''
              )
              COLUMNS cnt bigint PATH 'cnt'
            ) AS x
          )
        )
        ELSE jsonb_build_object('table_name', targets.table_name, 'audit_note', 'full count not available to audit role')
      END
      ORDER BY targets.table_name
    ), '[]'::jsonb) AS data
    FROM (VALUES
      ('properties'), ('profiles'), ('inquiries'), ('reports'),
      ('activity_logs'), ('saved_properties'), ('visit_requests'),
      ('demo_requests'), ('scan_requests'), ('platform_settings'),
      ('agencies'), ('featured_listings'), ('plan_requests')
    ) AS targets(table_name)
    LEFT JOIN pg_namespace AS namespace ON namespace.nspname = 'public'
    LEFT JOIN pg_class AS relation
      ON relation.relnamespace = namespace.oid
      AND relation.relname = targets.table_name
      AND relation.relkind IN ('r', 'p')
  ),
  distributions AS (
    SELECT coalesce(jsonb_agg(
      CASE
        WHEN attribute.attname IS NULL THEN jsonb_build_object(
          'field', targets.table_name || '.' || targets.column_name,
          'audit_note', 'field not present'
        )
        WHEN has_schema_privilege(namespace.oid, 'USAGE')
          AND has_column_privilege(relation.oid, attribute.attnum, 'SELECT')
          AND NOT row_security_active(relation.oid)
        THEN jsonb_build_object(
          'field', targets.table_name || '.' || targets.column_name,
          'buckets', (
            SELECT coalesce(jsonb_agg(x.item::jsonb), '[]'::jsonb)
            FROM xmltable(
              '/table/row'
              PASSING query_to_xml(
                format($q$
                  SELECT jsonb_build_object('bucket', bucket, 'row_count', row_count) AS item
                  FROM (
                    SELECT CASE
                      WHEN %I IS NULL THEN '<null>'
                      WHEN %I::text = ANY (%L::text[]) THEN %I::text
                      ELSE '<other>'
                    END AS bucket,
                    count(*) AS row_count
                    FROM public.%I
                    GROUP BY 1
                  ) AS grouped
                  ORDER BY bucket
                $q$, targets.column_name, targets.column_name, targets.known_values, targets.column_name, targets.table_name),
                false, false, ''
              )
              COLUMNS item text PATH 'item'
            ) AS x
          )
        )
        ELSE jsonb_build_object(
          'field', targets.table_name || '.' || targets.column_name,
          'audit_note', 'distribution not fully visible to audit role'
        )
      END
      ORDER BY targets.table_name, targets.column_name
    ), '[]'::jsonb) AS data
    FROM (VALUES
      ('properties', 'status', ARRAY['approved','pending','rejected','archived']),
      ('inquiries', 'status', ARRAY['new','in_progress','handled']),
      ('reports', 'status', ARRAY['pending','resolved','dismissed']),
      ('visit_requests', 'status', ARRAY['pending','confirmed','cancelled','canceled','declined','rejected','completed']),
      ('profiles', 'is_blocked', ARRAY['true','false'])
    ) AS targets(table_name, column_name, known_values)
    LEFT JOIN pg_namespace AS namespace ON namespace.nspname = 'public'
    LEFT JOIN pg_class AS relation
      ON relation.relnamespace = namespace.oid
      AND relation.relname = targets.table_name
      AND relation.relkind IN ('r', 'p')
    LEFT JOIN pg_attribute AS attribute
      ON attribute.attrelid = relation.oid
      AND attribute.attname = targets.column_name
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
  ),
  inquiry_access AS (
    SELECT
      count(attribute.attname) AS columns_present,
      bool_and(
        has_schema_privilege(namespace.oid, 'USAGE')
        AND has_column_privilege(relation.oid, attribute.attnum, 'SELECT')
        AND NOT row_security_active(relation.oid)
      ) AS fully_visible
    FROM (VALUES ('inquiries', 'property_id'), ('properties', 'id')) AS expected(table_name, column_name)
    LEFT JOIN pg_namespace AS namespace ON namespace.nspname = 'public'
    LEFT JOIN pg_class AS relation
      ON relation.relnamespace = namespace.oid
      AND relation.relname = expected.table_name
      AND relation.relkind IN ('r', 'p')
    LEFT JOIN pg_attribute AS attribute
      ON attribute.attrelid = relation.oid
      AND attribute.attname = expected.column_name
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
  ),
  inquiry_references AS (
    SELECT
      CASE
        WHEN ia.columns_present <> 2 THEN jsonb_build_object('audit_note', 'inquiry or property reference field not present')
        WHEN NOT ia.fully_visible THEN jsonb_build_object('audit_note', 'reference counts not fully visible to audit role')
        ELSE (
          SELECT x.item::jsonb
          FROM xmltable(
            '/table/row'
            PASSING query_to_xml(
              $q$
                SELECT jsonb_build_object(
                  'inquiries_total', count(*),
                  'null_property_reference', count(*) FILTER (WHERE inquiry.property_id IS NULL),
                  'unmatched_property_reference', count(*) FILTER (WHERE inquiry.property_id IS NOT NULL AND property.id IS NULL),
                  'matched_property_reference', count(*) FILTER (WHERE property.id IS NOT NULL)
                ) AS item
                FROM public.inquiries AS inquiry
                LEFT JOIN public.properties AS property ON property.id = inquiry.property_id
              $q$,
              false, false, ''
            )
            COLUMNS item text PATH 'item'
          ) AS x
        )
      END AS data
    FROM inquiry_access AS ia
  )
SELECT section, data
FROM (
  SELECT 1 AS ord, 'snapshot' AS section, data FROM snapshot
  UNION ALL SELECT 2, 'migrations', data FROM migrations
  UNION ALL SELECT 3, 'relations', data FROM relations
  UNION ALL SELECT 4, 'columns', data FROM columns_info
  UNION ALL SELECT 5, 'enums', data FROM enums
  UNION ALL SELECT 6, 'constraints', data FROM constraints
  UNION ALL SELECT 7, 'indexes', data FROM indexes
  UNION ALL SELECT 8, 'rls_policies', data FROM rls_policies
  UNION ALL SELECT 9, 'triggers', data FROM triggers
  UNION ALL SELECT 10, 'routines', data FROM routines
  UNION ALL SELECT 11, 'grants', data FROM grants
  UNION ALL SELECT 12, 'storage_buckets', data FROM storage_buckets
  UNION ALL SELECT 13, 'row_counts', data FROM row_counts
  UNION ALL SELECT 14, 'distributions', data FROM distributions
  UNION ALL SELECT 15, 'inquiry_references', data FROM inquiry_references
) AS report
ORDER BY ord;
