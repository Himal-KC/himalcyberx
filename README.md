# HimalCyberX

Independent cybersecurity news, threat intelligence, tutorials and hands-on cyber labs.

**Live site:** https://himalcyberx.com · **Founder & editor:** [Himal KC](https://himalcyberx.com/authors/himal-kc)

## Stack

- **Next.js 16** (App Router) + **Tailwind CSS**, hosted on **Vercel**
- **Supabase** for the database, auth and image storage
- **HCX Agent**: an AI research → draft → review → publish pipeline (OpenAI, Tavily, CISA KEV, NVD)

## Daily auto-publisher

Every day the site publishes **1 news article, 1 tutorial and 1 cyber lab** automatically.

- Topics: newest CISA Known Exploited Vulnerabilities for articles, and curated lists in
  `lib/auto-publish/topics.ts` for tutorials and labs.
- Runner: `lib/auto-publish/runner.ts`, called every 5 minutes by Supabase `pg_cron` via
  `/api/cron/auto-publish` (see `supabase/auto-publish-migration.sql`).
- A piece goes live only if the agent's readiness check passes; otherwise it stays a draft marked
  **Needs review** in the admin Overview.
- Requires `AUTO_PUBLISH_ENABLED=true`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`,
  `TAVILY_API_KEY` and `CRON_SECRET` in Vercel.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000. Admin is at `/admin`.

## Deployment

Pull requests to `main` must pass the Vercel build check. They merge automatically when it passes
and deploy to production on merge.

## Security

Found a vulnerability? See [`/.well-known/security.txt`](https://himalcyberx.com/.well-known/security.txt).
