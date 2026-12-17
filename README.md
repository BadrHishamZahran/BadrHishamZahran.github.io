# Badr — Personal Portfolio

A responsive personal portfolio with a fixed side section indexer and a secure, remote Admin dashboard. The project uses React + Vite on the frontend and Supabase-managed Auth, Postgres content storage and image storage. It does not require a custom FastAPI or Django server.

## Quick start

1. Follow [`SETUP.md`](SETUP.md) to create the Supabase project, admin account, database policies and storage bucket.
2. Configure `frontend/.env` from `frontend/.env.example`.
3. Run:

```bash
cd frontend
npm install && npm run dev
```

Public site: `/`  
Admin login: `/admin/login`

## Features

- English-first single-page personal portfolio.
- Side section indexer that tracks the active section and supports smooth navigation.
- Light / dark mode.
- Admin sign-in from any device using Supabase Auth.
- Profile photo upload.
- Certificate image drag-and-drop upload with preview.
- Manage projects, skills, experience, education, certificates and social links.
- Change section visibility and order.
- Publish changes to Supabase so the public site updates across devices.

See `SETUP.md` for the full setup, deployment and security checklist.
