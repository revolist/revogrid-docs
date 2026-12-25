-- GoogleSQL template: replace YOUR_BIGQUERY_PROJECT with the authorized export project.
-- Use finalized daily GA4 tables only.
-- Named parameters: scan_from DATE, scan_through DATE, stream_id STRING,
-- analysis_salt STRING (fresh private random value; never commit or log it).
-- Assert expected table coverage, not that every table is already fully processed.
ASSERT @scan_from <= @scan_through AS 'Invalid scan date range';
ASSERT LENGTH(@analysis_salt) >= 32 AS 'Use a fresh private random analysis salt';
ASSERT (
  SELECT COUNT(*) FROM `YOUR_BIGQUERY_PROJECT.analytics_450174596.INFORMATION_SCHEMA.TABLES`
  WHERE table_type = 'BASE TABLE' AND REGEXP_CONTAINS(table_name, r'^events_\d{8}$')
    AND table_name BETWEEN CONCAT('events_', FORMAT_DATE('%Y%m%d', @scan_from))
      AND CONCAT('events_', FORMAT_DATE('%Y%m%d', @scan_through))
) = DATE_DIFF(@scan_through, @scan_from, DAY) + 1 AS 'Missing daily export tables';

WITH selected AS (
  SELECT
    event_date, event_timestamp, event_name, user_pseudo_id,
    COALESCE(privacy_info.analytics_storage, 'Unset') AS analytics_storage,
    (SELECT MAX(value.string_value) FROM UNNEST(event_params)
      WHERE key = 'page_location') AS page_location,
    (SELECT MAX(COALESCE(CAST(value.int_value AS STRING), value.string_value))
      FROM UNNEST(event_params) WHERE key = 'ga_session_id') AS ga_session,
    (SELECT MAX(COALESCE(CAST(value.int_value AS STRING), value.string_value))
      FROM UNNEST(event_params) WHERE key = 'session_id') AS mp_session,
    IF(LOWER(TRIM(ecommerce.transaction_id)) IN ('', '(not set)', 'undefined', 'null'), NULL, ecommerce.transaction_id) AS ecommerce_transaction,
    (SELECT MAX(value.string_value) FROM UNNEST(event_params)
      WHERE key = 'transaction_id' AND LOWER(TRIM(value.string_value)) NOT IN ('', '(not set)', 'undefined', 'null')) AS param_transaction
  FROM `YOUR_BIGQUERY_PROJECT.analytics_450174596.events_*`
  WHERE _TABLE_SUFFIX BETWEEN FORMAT_DATE('%Y%m%d', @scan_from)
      AND FORMAT_DATE('%Y%m%d', @scan_through)
    AND REGEXP_CONTAINS(_TABLE_SUFFIX, r'^\d{8}$')
    AND stream_id = @stream_id
    AND event_name IN ('page_view', 'begin_checkout', 'purchase')
), cleaned AS (
  SELECT *,
    IF(REGEXP_CONTAINS(page_location, r'(?i)^https?://[^/?#]+'),
      LOWER(NET.HOST(page_location)), NULL) AS page_host,
    REGEXP_REPLACE(REGEXP_REPLACE(
      COALESCE(REGEXP_EXTRACT(page_location, r'(?i)^https?://[^/?#]+(/[^?#]*)'), '/'),
      r'\.html$', ''), r'/+$', '') AS page_path,
    CASE
      WHEN ga_session IS NOT NULL AND mp_session IS NOT NULL AND ga_session != mp_session THEN NULL
      ELSE COALESCE(ga_session, mp_session)
    END AS session_id,
    CASE
      WHEN ecommerce_transaction IS NOT NULL AND NULLIF(param_transaction, '') IS NOT NULL
        AND ecommerce_transaction != param_transaction THEN NULL
      ELSE COALESCE(ecommerce_transaction, NULLIF(param_transaction, ''))
    END AS transaction_id
  FROM selected
), classified AS (
  SELECT *, CASE
    -- Canonical GTM checkout trigger only fires on the marketing domains.
    WHEN event_name = 'begin_checkout' AND page_host IN ('rv-grid.com', 'www.rv-grid.com') THEN 'checkout'
    -- Measurement Protocol purchase events may omit page_location entirely.
    -- Reject explicitly non-production or malformed locations rather than
    -- treating all hosts except the preview as production.
    WHEN event_name = 'purchase' AND (
      NULLIF(TRIM(page_location), '') IS NULL
      OR page_host IN ('rv-grid.com', 'www.rv-grid.com', 'pro.rv-grid.com',
        'demo.rv-grid.com', 'gantt.rv-grid.com', 'pivot.rv-grid.com',
        'kanban.rv-grid.com', 'scheduler.rv-grid.com')
    ) THEN 'purchase'
    WHEN event_name = 'page_view' AND (
      (page_host IN ('rv-grid.com', 'www.rv-grid.com') AND REGEXP_CONTAINS(page_path, r'^/demo(/|$)'))
      OR page_host IN ('demo.rv-grid.com', 'gantt.rv-grid.com', 'pivot.rv-grid.com',
        'kanban.rv-grid.com', 'scheduler.rv-grid.com')
      OR (page_host = 'pro.rv-grid.com' AND REGEXP_CONTAINS(page_path, r'^/demos(/|$)'))
    ) THEN 'demo'
    WHEN event_name = 'page_view' AND page_host IN ('rv-grid.com', 'www.rv-grid.com')
      AND page_path = '/pricing' THEN 'pricing'
    WHEN event_name = 'page_view' AND page_host IN ('rv-grid.com', 'www.rv-grid.com')
      AND page_path = '/trial' THEN 'trial'
  END AS stage
  FROM cleaned
)
SELECT
  FORMAT_DATE('%F', PARSE_DATE('%Y%m%d', event_date)) AS event_date,
  CAST(event_timestamp AS STRING) AS event_timestamp,
  stage, analytics_storage,
  IF(analytics_storage = 'Yes' AND NULLIF(user_pseudo_id, '') IS NOT NULL,
    TO_HEX(SHA256(CONCAT(@analysis_salt, ':browser:', user_pseudo_id))), NULL) AS browser_key,
  IF(analytics_storage = 'Yes' AND NULLIF(user_pseudo_id, '') IS NOT NULL
    AND REGEXP_CONTAINS(session_id, r'^\d+$'),
    TO_HEX(SHA256(CONCAT(@analysis_salt, ':session:', user_pseudo_id, ':', session_id))), NULL) AS session_key,
  IF(analytics_storage = 'Yes' AND stage = 'purchase'
    AND LOWER(TRIM(transaction_id)) NOT IN ('', '(not set)', 'undefined', 'null'),
    TO_HEX(SHA256(CONCAT(@analysis_salt, ':transaction:', transaction_id))), NULL) AS transaction_key
FROM classified
WHERE stage IS NOT NULL
;
