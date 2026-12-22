# CHEATCODE™ Website

Better Indulgence brand website for CHEATCODE, starting with high protein ice cream. Currently delivering in Ahmedabad.

## Stack
- React 19
- Vite 7
- CSS

## Brand
- Tagline: You Can Cheat Without Regret.
- USP: 8-10g Protein per 100 ml tub · Zero Added Sugar · 3-5g Fibre
- Prices per 100 ml tub: Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129. No offer pricing. Boxes of 3/6/9/12, mixed box is the sum of selected tubs. Delivery ₹60 on 3/6, free on 9/12, Ahmedabad only in 30 minutes.
- Instagram: @houseofcheatcode

## Run locally
```bash
npm install
npm run dev
npm run start
```

## Build
```bash
npm run build
```


## CHEATCODE Orders Setup

1. Run `supabase/orders.sql` in the Supabase SQL Editor.
2. Add these Vercel environment variables: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`.
3. In Razorpay Dashboard, create a webhook pointing to `https://YOUR-DOMAIN/api/razorpay-webhook` and subscribe to `payment.captured` and `payment.failed`.
4. Open `/admin/orders` and use the value of `ADMIN_PASSWORD` to view/manage orders.

Never expose the Razorpay secret, webhook secret, Supabase service-role key, or admin password in client-side code.
