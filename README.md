# DEEP.HQ — AI Systems & Digital Growth

A responsive website for DEEP.HQ, covering AI automation, agents, chatbots, business-system integrations, social media, and Meta Ads. The Home page includes the About section and CEO profile.

## Deploy on Vercel
This repo is connected to Vercel via GitHub. **Every push to `main` auto-deploys production**; other branches get preview URLs.

First-time setup (if the project is not linked yet):
1. Go to https://vercel.com/new and import this GitHub repository.
2. Framework preset: **Other** (no build step). Leave build command and output directory empty.
3. Click **Deploy**.

`vercel.json` enables Git auto-deploy, clean URLs (`/services`, `/order`) and long-term caching for assets.

## Local preview
```
python3 -m http.server 8000
```

## Admin panel
Visit `/admin` — password **evil123** (override with the `ADMIN_PASSWORD` env var if you want to change it).
Edit services (name, description, billing, and price or custom-quote terms), home-page stats, WhatsApp number, and reviews.

Saved data is stored in **Vercel Blob**. One-time setup: Vercel project → **Storage** → **Create Database** → **Blob** → **Connect** → Redeploy.
Stores connected this way use **OIDC**: Vercel injects `BLOB_STORE_ID` and attaches a short-lived identity token to each request, so there is no token to copy or rotate.
Stores connected with a **read-write token** (`BLOB_READ_WRITE_TOKEN`, including custom-prefixed variants) keep working too — either setup needs no extra configuration.
Until connected, the site serves the defaults in `data/*.json`.

## Orders
The order form opens WhatsApp (number set in admin) with the order details pre-filled.

## Reviews
`/reviews` — public page where anyone can post a review (stored in Vercel Blob via `/api/reviews`).
Admins can delete reviews from `/admin`.

## Services → Order
Clicking a service card on Home/Services opens `/order?service=<id>` with that service pre-selected.
