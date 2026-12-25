# PothaPola — Sri Lankan Second-hand Book Marketplace

A Next.js + TypeScript + Tailwind + Supabase starter for buying and selling pre-loved books in Sri Lanka.

## Features
- English / Sinhala interface toggle (preference stored in localStorage)
- Search, category, district and price filters
- Book detail pages with seller contact via WhatsApp / phone
- Supabase email authentication
- Seller dashboard: create, edit, delete and mark listings sold
- Wishlist
- Admin moderation dashboard (admin role enforced by database policies)
- Responsive layouts and LKR pricing
- Supabase SQL schema, triggers, storage bucket and RLS policies

## 1. Install
```bash
npm install
cp .env.example .env.local
```
Fill `.env.local` with your Supabase project URL and anon key.

## 2. Supabase setup
1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. In **Authentication → Providers**, enable Email.
4. In **Storage**, confirm the `book-images` bucket was created by SQL (or create a public bucket with that name).
5. Create your first user through the app. In Supabase SQL Editor, promote that account:
```sql
update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';
```
The app uses RLS. Never put a Supabase service-role key in the browser.

## 3. Run locally
```bash
npm run dev
```
Open http://localhost:3000.

## 4. Deploy to Vercel
- Push the project to GitHub.
- Import the repository in Vercel.
- Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables.
- Deploy.

## Important production checklist
- Configure Supabase Auth email templates and your production redirect URLs.
- Set appropriate storage limits and image moderation.
- Add rate limiting / CAPTCHA to public reporting and auth endpoints.
- Review local privacy, consumer-protection and marketplace obligations.
- Add a verified support process before taking payments. This starter does **not** process payments or hold funds.
- Test RLS using separate buyer, seller and admin accounts before launch.

## Project structure
```text
src/
  app/                 App Router pages and API endpoints
  components/          Header, book cards, language toggle
  lib/                 Supabase clients, translations, helpers
supabase/schema.sql    Tables, triggers, RLS and storage
```

This is a functional MVP foundation. You must configure Supabase and test the policies before public production use.
