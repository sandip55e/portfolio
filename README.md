# Sandip Paul portfolio (Vercel + Supabase)

## Setup
1. Supabase: create a free project, open SQL Editor, paste and run `supabase/schema.sql`.
   **Already ran it before?** Run only `supabase/admin.sql` (adds project screenshots).
2. Supabase: Project Settings > API. Copy the Project URL and the `service_role` key.
3. Push this folder to GitHub, then import it in Vercel (no build settings needed).
4. Vercel: Settings > Environment Variables. Add the four below, then **redeploy**.

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key |
| `ADMIN_USERNAME` | your admin user ID |
| `ADMIN_PASSWORD` | your admin password (any length; longer is safer) |

Keep these secret. They are only read in `api/`, never in the browser.

## Admin dashboard
Open `https://your-site.vercel.app/admin` and sign in.

- Edit all site text, logos, skills, journey, contact details and WhatsApp number, then **Save changes**.
- Add, edit, hide, reorder or delete projects (each has its own save button).
- Read and delete contact form messages.
- Changes show on the site on the next page load.
- A sign-in lasts 8 hours. Changing the user ID or password in Vercel (then redeploying) signs out all sessions.
- Images: PNG, JPG, WebP or GIF up to 2 MB, stored in a public `site-assets` bucket created on first upload.

## Local testing
`npm i -g vercel`, copy `.env.example` to `.env`, fill it in, then run `vercel dev`.
