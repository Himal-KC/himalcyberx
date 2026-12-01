-- HimalCyberX daily auto-publisher
-- Run once in the Supabase SQL Editor (Dashboard → SQL Editor → New query → paste → Run).
--
-- Creates the job table used by /api/cron/auto-publish and schedules pg_cron to
-- call that endpoint every 5 minutes. Each call advances today's three jobs
-- (1 article, 1 tutorial, 1 cyber lab) through the HCX Agent pipeline.
--
-- PREREQUISITES (already done if publish-notifications-cron.sql is running):
--   * Extensions pg_cron and pg_net enabled
--   * Vault secret 'himalcyberx_cron_secret' equal to CRON_SECRET in Vercel
-- Vercel environment variables needed:
--   AUTO_PUBLISH_ENABLED=true, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY, TAVILY_API_KEY, CRON_SECRET

-- ---------------------------------------------------------------------------
-- 1. Job table
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.auto_publish_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_date date NOT NULL,
  content_type text NOT NULL,
  topic text NOT NULL,
  tried_topics text[] NOT NULL DEFAULT '{}',
  topic_swaps integer NOT NULL DEFAULT 0,
  agent_run_id uuid NULL REFERENCES public.agent_runs(id) ON DELETE SET NULL,
  step text NOT NULL DEFAULT 'research',
  status text NOT NULL DEFAULT 'pending',
  attempts integer NOT NULL DEFAULT 0,
  research_improvements integer NOT NULL DEFAULT 0,
  revision_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz NULL,
  last_error text NULL,
  published_url text NULL,
  log jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT auto_publish_jobs_content_type_check
    CHECK (content_type IN ('article', 'tutorial', 'lab')),
  CONSTRAINT auto_publish_jobs_status_check
    CHECK (status IN ('pending', 'running', 'published', 'needs_review', 'failed')),
  CONSTRAINT auto_publish_jobs_step_check
    CHECK (step IN (
      'research', 'improve_research', 'generate', 'categorize', 'review',
      'cleanup', 'revise', 'accept', 'image', 'readiness', 'publish', 'done'
    )),
  CONSTRAINT auto_publish_jobs_one_per_type_per_day UNIQUE (run_date, content_type)
);

CREATE INDEX IF NOT EXISTS auto_publish_jobs_run_date_idx
  ON public.auto_publish_jobs (run_date DESC);

CREATE OR REPLACE FUNCTION public.set_auto_publish_jobs_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS auto_publish_jobs_set_updated_at ON public.auto_publish_jobs;
CREATE TRIGGER auto_publish_jobs_set_updated_at
BEFORE UPDATE ON public.auto_publish_jobs
FOR EACH ROW
EXECUTE FUNCTION public.set_auto_publish_jobs_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Row level security: admins can read; only the service role writes.
-- ---------------------------------------------------------------------------

ALTER TABLE public.auto_publish_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "auto_publish_jobs_admin_select" ON public.auto_publish_jobs;
CREATE POLICY "auto_publish_jobs_admin_select"
  ON public.auto_publish_jobs
  FOR SELECT
  TO authenticated
  USING (public.is_hcx_admin());

-- ---------------------------------------------------------------------------
-- 3. Schedule: every 5 minutes (UTC). The endpoint does nothing once today's
--    three jobs are finished, so frequent calls are cheap.
-- ---------------------------------------------------------------------------

SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'himalcyberx-auto-publish';

SELECT cron.schedule(
  'himalcyberx-auto-publish',
  '*/5 * * * *',
  $$
  SELECT net.http_get(
    url := 'https://himalcyberx.com/api/cron/auto-publish',
    headers := jsonb_build_object(
      'Authorization',
      'Bearer ' || (
        SELECT decrypted_secret
        FROM vault.decrypted_secrets
        WHERE name = 'himalcyberx_cron_secret'
        LIMIT 1
      )
    ),
    timeout_milliseconds := 290000
  ) AS request_id;
  $$
);

-- OPTIONAL: see today's jobs
-- SELECT content_type, status, step, topic, last_error, published_url
-- FROM public.auto_publish_jobs
-- ORDER BY run_date DESC, content_type;

-- OPTIONAL: pause the auto-publisher
-- SELECT cron.unschedule('himalcyberx-auto-publish');
