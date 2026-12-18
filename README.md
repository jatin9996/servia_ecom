# Seravia

Doctor-owned skincare commerce for Indian skin. Next.js storefront and admin desk, backed by the Nest API.

## Stack

- **Next.js** storefront and admin (App Router)
- **Nest API** at `API_URL` (default `http://localhost:4000/api/v1`)
- Payments, shipping, OTP, and notifications are **simulated on the Nest backend**. This app does not use live Shiprocket or MSG91 keys.
- **Razorpay** for live UPI, cards, netbanking and wallets when keys are set on the API
- **Seravia Pay sandbox** (`/payments/simulate-capture`) when payments are simulated, so checkout still completes

## Run

```bash
npm install
npm run dev
```

Shop: http://localhost:3000  
Admin: http://localhost:3000/admin  

Optional: set `NEXT_PUBLIC_SITE_URL` for canonical / Open Graph URLs (defaults to `https://seravia.life`).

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

Use Razorpay test keys on the Nest API first. Checkout opens Razorpay Checkout when the API is in live mode. Without live keys, confirming payment calls Nest `POST /payments/simulate-capture` and never charges a card.
