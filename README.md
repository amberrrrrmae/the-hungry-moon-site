# The Hungry Moon — Restaurant Operations & Ordering System

Minimalist, real-time 4-portal restaurant system powered by React 19, TypeScript, Vite, Tailwind CSS v4, and Supabase Realtime across 21 `hm_*` tables.

## Live Deployment URLs

- **Production:** https://hungry-moon.vercel.app
- **Customer Storefront:** https://hungry-moon.vercel.app/#/
- **Customer Sign In:** https://hungry-moon.vercel.app/#/signin
- **Admin Portal:** https://hungry-moon.vercel.app/#/admin
- **Kitchen Portal (KDS):** https://hungry-moon.vercel.app/#/kitchen
- **Service Portal (POS / Floor):** https://hungry-moon.vercel.app/#/service

## Demo Accounts

- **Customer (`/#/signin`):** `luna.d@moonmail.ph` / any 4+ character password (e.g. `moonlight`) or Guest checkout
- **Admin (`/#/admin`):**
  - `admin` / `moonlight` (PIN `1111`) — Selene Arcilla
  - `tala.e` / `moonlight` (PIN `1112`) — Tala Evangelista
- **Kitchen (`/#/kitchen`):**
  - `kitchen` / `moonlight` (PIN `2222`) — Chef Ramon Lualhati
  - `dante.m` / `moonlight` (PIN `2223`) — Dante Mercado
- **Service (`/#/service`):**
  - `service` / `moonlight` (PIN `3333`) — Aurora Pascual
  - `liway.t` / `moonlight` (PIN `3334`) — Liwayway Tolentino

## Tech & Live Sync

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Database & Realtime:** Supabase (`supabase/schema.sql`, 21 `hm_*` tables with `postgres_changes` live sync across all 4 portals)

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
