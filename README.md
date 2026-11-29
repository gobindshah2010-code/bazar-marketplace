# Bazar

A responsive Next.js marketplace storefront for deployment on Vercel. Supabase provides buyer/seller authentication and persistent seller product listings.

## Run locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Set the Supabase values in `.env.local` before testing account registration and listings.

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates the profiles and products tables, signup profile trigger, and row-level security policies.
3. In Supabase project settings, copy the project URL and the public publishable key (or legacy anon key).
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
5. In Supabase Authentication URL settings, set the site URL to your Vercel domain and allow that domain as a redirect URL.

Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_` variable or in browser code.

## Deploy and update on Vercel

1. In the Vercel project, open **Settings → Environment Variables**.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the values from Supabase. Enable them for Production (and Preview/Development if desired).
3. Redeploy the latest commit so the new environment variables are applied.
4. Register a buyer and seller test account, then publish a test listing from the seller account.

The storefront includes sample products for presentation; listings created by sellers are persisted in Supabase and are publicly visible. Email verification settings are controlled in Supabase Authentication.

## Not yet implemented

Checkout, orders, payment processing, image uploads/storage, buyer addresses, saved-item persistence, seller moderation, and production operational safeguards are not connected. Do not accept real orders or payments until those workflows, policies, and legal requirements are implemented and tested.
