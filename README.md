# Sandip Paul portfolio (Vercel + Supabase)

## Setup
1. Supabase: create a free project, open SQL Editor, paste and run `supabase/schema.sql`.
2. Supabase: Project Settings > API. Copy the Project URL and the `service_role` key.
3. Push this folder to GitHub, then import it in Vercel (no build settings needed).
4. Vercel: Settings > Environment Variables. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Redeploy.

Keep the service_role key secret. It is only used in `api/`, never in the browser.

## Use
- Contact messages appear in Supabase > Table Editor > messages.
- Add, edit or reorder projects in Table Editor > projects (set `published` off to hide one).
- Change the fallback EMAIL in `js/script.js`.

## Local testing
`npm i -g vercel`, copy `.env.example` to `.env`, then run `vercel dev`.
