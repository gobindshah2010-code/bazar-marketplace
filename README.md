# Bazar

A responsive Next.js marketplace storefront for deployment on Vercel. Supabase provides buyer/seller authentication, seller product listings and images, and buyer orders with delivery details visible to the relevant sellers.

## Run locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Set the Supabase values in `.env.local` before testing account registration and listings.

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates the profiles, products, and order tables; the product image bucket; signup/order functions; and row-level security policies. Re-run it on an existing project to add the new order and image-upload features.
3. In Supabase project settings, copy the project URL and the public publishable key (or legacy anon key).
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
5. In Supabase Authentication URL settings, set the site URL to your Vercel domain and allow that domain as a redirect URL.

Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_` variable or in browser code.

## Deploy and update on Vercel

1. In the Vercel project, open **Settings → Environment Variables**.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the values from Supabase. Enable them for Production (and Preview/Development if desired).
3. Redeploy the latest commit so the new environment variables are applied.
4. Register a buyer and seller test account, then publish a test listing from the seller account.

Seller product photos upload to the public `product-images` bucket (up to 5 MB per image). Buyers can place orders for live seller listings; their delivery contact/address is stored with the order and is visible in the dashboard of each seller whose product is in it. Sample products are presentation-only. Payments are not connected, and placing an order does not collect payment or send an email. Email verification settings are controlled in Supabase Authentication.

## Not yet implemented

Payment processing, saved-item persistence, seller moderation, and production operational safeguards are not connected. Do not accept real payments until those workflows, policies, and legal requirements are implemented and tested.
