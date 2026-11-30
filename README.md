# Bazar

A responsive Next.js marketplace storefront for deployment on Vercel. Supabase provides buyer/seller authentication, seller product listings and images, and buyer orders with delivery details visible to the relevant sellers.

## Run locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Set the Supabase and Khalti values in `.env.local` before testing account registration, listings, and checkout. Keep `SUPABASE_SERVICE_ROLE_KEY` and `KHALTI_SECRET_KEY` server-only; never expose either in a `NEXT_PUBLIC_` variable.

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates the profiles, products, and order tables; the product image bucket; signup/order functions; and row-level security policies. Re-run it on an existing project to add the new order and image-upload features.
3. In Supabase project settings, copy the project URL and the public publishable key (or legacy anon key).
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`. The service-role key is only used in server routes to verify Khalti callback payments and must never be exposed to the browser.
5. Create a Khalti merchant account. Use the merchant dashboard's sandbox `live_secret_key` with `KHALTI_ENV=sandbox`; use the production secret key with `KHALTI_ENV=production`.
6. Set `KHALTI_SECRET_KEY` and `KHALTI_ENV` in `.env.local`, and set `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000` for local work or your public HTTPS site URL for deployment.
7. In Supabase Authentication URL settings, set the site URL to your Vercel domain and allow that domain as a redirect URL.

Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_` variable or in browser code.

## Deploy and update on Vercel

1. In the Vercel project, open **Settings → Environment Variables**.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `KHALTI_ENV`, and `KHALTI_SECRET_KEY`. Keep secret keys in server-only variables; set the site URL to the deployed domain and use the matching Khalti environment/key.
3. Redeploy the latest commit so the environment variables are applied.
4. Register a buyer and seller test account, publish a listing, then place a test order using Khalti sandbox credentials.

There are no built-in sample product listings; new seller listings require a photo uploaded to the public `product-images` bucket (up to 5 MB). Only products published by sellers appear in the storefront. Sellers can manage their listings in **My listings**, unpublishing or permanently deleting them. Listings linked to order history cannot be deleted, but can be unpublished. Buyers can pay for live seller listings with Khalti; the server verifies the callback through Khalti's lookup API before marking an order paid. Buyer delivery details are visible only to sellers of paid orders. Email verification settings are controlled in Supabase Authentication.

## Not yet implemented

Refund automation, saved-item persistence, seller moderation, and production operational safeguards are not connected. Test the complete sandbox flow and configure production merchant credentials before accepting real payments.
