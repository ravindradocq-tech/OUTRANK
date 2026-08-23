# OUTRANK MVP

A phone-friendly Outbid-style pay-to-rank leaderboard prototype.

## What works now

- Live leaderboard
- Higher bid = higher rank
- Add new listings
- Update an existing listing with a higher bid
- "Outbid" button calculates the next test bid
- Data persists in browser localStorage
- Responsive mobile UI
- No payment integration yet

## Run

You can simply open `index.html` in a browser for a local demo.

For deployment, upload the three files (`index.html`, `style.css`, `app.js`) to any static hosting service.

## Important

This is a TEST MVP. It does not process real money.

Before accepting real payments, add:
1. Server-side database (Supabase/Postgres)
2. Authentication/admin controls
3. Payment provider
4. Payment webhooks
5. Server-side bid validation
6. Refund/dispute handling
7. Terms, privacy and paid-placement disclosure
8. Abuse/report system

Never trust a client-side bid amount for real money.
