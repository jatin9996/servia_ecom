# Seravia

Doctor-owned skincare commerce for Indian skin. Next.js storefront and admin desk, backed by the Nest API.

## Stack

- **Next.js** storefront and admin (App Router)
- **Nest API** at `API_URL` (default `http://localhost:4000/api/v1`)
- Payments stay on **Razorpay test mode**. Shipping and notifications stay simulated until live credentials are added.
- Phone verification uses **Firebase Authentication**. Local test mode uses the Firebase Auth emulator and does not send SMS.
- **Razorpay** for UPI, cards, netbanking and wallets when the API is in `test` or `live` mode
- **Seravia Pay sandbox** (`/payments/simulate-capture`) when payments are simulated, so checkout still completes

## Run

```bash
npm install
npm run dev
```

Shop: http://localhost:3000  
Admin: http://localhost:3000/admin  

Optional: set `NEXT_PUBLIC_SITE_URL` for canonical / Open Graph URLs (defaults to `https://seravia.life`).

Configure admin and customer accounts explicitly via backend environment variables (`SEED_ADMIN_*`, `SEED_CUSTOMER_*`) only on isolated development/test databases. Demo credentials are not embedded in the login UI. Promo codes: `WELCOME10`, `CLINIC200`, `SPF50`.

## Razorpay test payments

Put the test keys on the Nest API only. The Key Secret and webhook secret must stay backend-only. The storefront may receive the public Key ID from checkout.

```
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
PAYMENTS_MODE=test
```

Restart Nest after changing those values. Checkout then opens Razorpay Checkout in test mode, verifies the payment signature, and does not charge a real card. Without test keys, confirming payment still calls Nest `POST /payments/simulate-capture`.

Optional: set `RAZORPAY_WEBHOOK_SECRET` and point the Razorpay dashboard webhook at `POST /api/v1/payments/razorpay-webhook`.

## Firebase phone verification (test mode)

Start the Nest API and the Firebase Auth emulator, then sign in with Login with OTP. The emulator does not send SMS. After you create a Firebase project, add the web config and Admin SDK credentials on the API and switch `PHONE_AUTH_MODE` to `firebase`.
