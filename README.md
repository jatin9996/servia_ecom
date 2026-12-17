# Seravia

Doctor-owned skincare commerce for Indian skin. Next.js frontend with JSON data store, admin desk, and Razorpay-style checkout.

## Stack

- **Next.js** storefront and admin (App Router)
- **JSON data store** (`src/data/*.json` loaded via `src/lib/store.ts`) ready to be swapped for a separate backend/database later
- **Razorpay** for live UPI, cards, netbanking and wallets
- **Seravia Pay sandbox** when Razorpay keys are empty, so the full order flow still runs

## Run

```bash
npm install
npm run dev
```

Shop: http://localhost:3000  
Admin: http://localhost:3000/admin

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@seravia.life | Seravia#Admin1 |
| Customer | mira@seravia.life | Seravia#Care1 |

Mira’s account has Seravia Points and past orders. Codes: `WELCOME10`, `CLINIC200`, `SPF50`.

## Live payments

Set these in `.env`, then restart:

```
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```

Use Razorpay test keys first. Checkout opens Razorpay Checkout (UPI, cards, netbanking, wallets). Without keys, Seravia Pay sandbox confirms the order locally and never charges a card.
