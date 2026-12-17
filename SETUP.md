# Setup — Badr Personal Portfolio

This project is a React + Vite static website with a remotely hosted, protected Admin dashboard. Supabase provides managed authentication, the content store and image storage; there is no custom FastAPI/Django server to deploy.

## 1. Create the Supabase project

1. Create a project at https://supabase.com/dashboard.
2. Open **Project Settings → API** (or **Connect**) and copy the Project URL and publishable/anon key.
3. Open **Authentication → Users → Add user** and create your own admin user with your email and a strong password. Disable public sign-ups in **Authentication → Settings** so visitors cannot create accounts.
4. Open **SQL Editor** and run the complete `supabase/schema.sql` script. Replace every occurrence of `badrhzahran700@gmail.com` with the exact email used by your Supabase Auth admin user. The script resets the SQL Editor role to its original role, checks that it is `postgres`, grants the required SQL table privileges, and creates the RLS policies.

The SQL creates one JSONB content record table and a public image bucket. Public visitors can read published portfolio content and images. Only the matching authenticated admin email can change content or upload/delete images. Row Level Security is the actual security boundary; hiding the Admin link is not security.

## 2. Configure the frontend

```bash
cd frontend
cp .env.example .env
```

Set the values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
VITE_ADMIN_EMAIL=you@example.com
```

Use the publishable/anon key only. Never put a Supabase `service_role` key in frontend code or a `VITE_` variable.

Then run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The public site is `/`; the private sign-in page is `/admin/login`.

## 3. Admin workflow

- Sign in with the user created in Supabase Auth.
- Edit Profile, Projects, Skills, Experience, Education, Certificates and Social Links.
- In Certificates, drag an image into the drop area or click it to browse. Uploads are stored in Supabase Storage and previewed before publishing.
- Use Sections to show/hide and reorder the public page sections.
- Press **Publish changes** to save the content JSON to Supabase. The public website reads the latest saved content.

The certificate and profile upload controls accept JPG, PNG, WebP or GIF images up to 8 MB. The site supports a single profile image and multiple certificate images.

## 4. Build and deploy

```bash
npm run build
```

Deploy the `frontend/dist` directory to Cloudflare Pages, Netlify, Vercel or another static host. Add the same three environment variables in the host's build settings, then redeploy. For a Vite project use:

- Build command: `npm run build`
- Output directory: `dist`
- Root / working directory: `frontend`

Configure SPA fallback/rewrites so `/admin/login` and `/admin/dashboard` serve `index.html`. Do not publish `.env`.

## 5. Security checklist

- Disable public sign-ups in Supabase Auth.
- Keep the SQL email allowlist in sync with `VITE_ADMIN_EMAIL`.
- Never expose the `service_role` key.
- Use a strong unique password and enable MFA for the Supabase account if available.
- The Admin page checks the configured email for convenience, but database and storage RLS policies enforce authorization.

## Current implementation scope

Implemented: responsive public one-page portfolio, side section indexer with active-section tracking, light/dark toggle, Supabase email/password login, profile image upload, certificate drag-and-drop image upload, editable content collections, section visibility/order controls, and publish-to-Supabase flow.

Not yet included: automatic deletion of old storage files when an image is replaced, certificate multi-file batch upload, drag-to-reorder cards with pointer interaction (currently use move-up/move-down controls), and richer per-section design settings. These can be added in the next iteration.
