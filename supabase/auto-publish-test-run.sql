-- HimalCyberX auto-publisher: test runs ("dry runs")
-- Run once in the Supabase SQL Editor (Dashboard → SQL Editor → New query → paste → Run).
--
-- A test run goes through the full pipeline (research → draft → review →
-- revisions → image → readiness) but stops before publishing, so the result
-- can be inspected safely. Test runs do not count toward the daily 3 pieces.

ALTER TABLE public.auto_publish_jobs
  ADD COLUMN IF NOT EXISTS dry_run boolean NOT NULL DEFAULT false;

ALTER TABLE public.auto_publish_jobs
  DROP CONSTRAINT IF EXISTS auto_publish_jobs_one_per_type_per_day;

CREATE UNIQUE INDEX IF NOT EXISTS auto_publish_jobs_one_real_per_type_per_day
  ON public.auto_publish_jobs (run_date, content_type)
  WHERE dry_run = false;
