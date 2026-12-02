# Ofentse Seshabela Studio and Projects (OSSP)

Contemporary visual arts gallery, project-based studio, and artist-development platform in Cape Town, South Africa (`101 Plein Street, Cape Town, 8000` · CIPC Reg `2025/310963/07`).

## Tech Stack
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Radix UI / shadcn primitives, Lucide Icons, React Router v6, Sonner Toasts, PWA (`public/manifest.json`, `public/sw.js`).
- **Backend & Storage:** Supabase (PostgreSQL, Auth, Storage buckets `studio-media`, `artist-submissions`, `brand-assets`, and Deno Edge Functions `send-email`, `broadcast-channel`, `payment-webhook`).

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and populate your Supabase project credentials:
   ```bash
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_SITE_URL=https://your-domain.co.za
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build production bundle:
   ```bash
   npm run build
   ```

## Supabase Deployment
1. Run [`supabase/migrations/001_ossp_schema.sql`](supabase/migrations/001_ossp_schema.sql) in the Supabase SQL Editor to create all 7 tables (`catalogue_items`, `exhibitions`, `projects`, `artists`, `artist_submissions`, `channel_subscribers`, `orders`), RLS policies, RPC helpers, and 3 storage buckets (`studio-media`, `artist-submissions`, `brand-assets`).
2. Optionally run [`supabase/seed.sql`](supabase/seed.sql) to seed *Genesis*, *Umphakathi Group Exhibition*, the 7 UMphakathi Playshops, the 7 facilitators + Ofentse Seshabela, and initial studio works.
3. Deploy Edge Functions & secrets:
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxx OSSP_ADMIN_EMAIL=ogseshabela@gmail.com OSSP_FROM_EMAIL="Ofentse Seshabela Studio <studio@yourdomain.co.za>"
   supabase functions deploy send-email
   supabase functions deploy broadcast-channel
   supabase functions deploy payment-webhook --no-verify-jwt
   ```
4. Create your Gallery Owner login in **Supabase Auth -> Users**, then sign in at `/login` to access `/admin`.
