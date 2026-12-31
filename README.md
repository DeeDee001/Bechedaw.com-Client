# Bechedaw.com — Client Web Application

Frontend web application for **Bechedaw.com**, a verified community buy-and-sell marketplace for pre-owned goods. Built with Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Recharts, and BetterAuth (MongoDB Adapter + JWT Plugin).

## Live URL
- Live Marketplace URL: _(Add deployed Vercel/Netlify client URL after deployment)_
- Backend API URL: _(Add deployed Express API URL after deployment)_

## Key Features
- **Marketplace Storefront**: Editorial marketplace Home page, Category directory, Advanced Search & Filter page (search, category, min/max price, condition, location, sort, pagination), and Listing Detail gallery.
- **Role-Based Authentication & Dashboards**: BetterAuth with MongoDB adapter & JWT plugin powering strict RBAC across **User (Buyer)**, **Seller (Verified/Pending gate)**, and **Admin** dashboards.
- **Stripe Checkout & PDF Receipts**: Server-verified Stripe Checkout flow, order timeline tracking, and downloadable PDF payment receipts (`jspdf`).
- **Bechedaw AI Shopping Assistant**: Conversational shopping assistant powered by Google Gemini on the backend and grounded in live active listings.
- **Buyer-Seller Messaging & Wishlist**: In-app direct messaging on listings, saved wishlist with price-drop alerts, and verified-delivery-only product reviews.

## Environment Variables (`.env`)
Keep `.env` out of version control and configure these keys before running:
- `MONGODB_URI` (MongoDB connection string — same database as server)
- `MONGODB_DB_NAME` (e.g. `bechedaw`)
- `BETTER_AUTH_SECRET` (Random 32+ character secret string)
- `BETTER_AUTH_URL` (Frontend URL, e.g. `http://localhost:3000`)
- `NEXT_PUBLIC_APP_URL` (Frontend URL, e.g. `http://localhost:3000`)
- `NEXT_PUBLIC_API_URL` (Express backend URL, e.g. `http://localhost:5000`)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (Stripe publishable key `pk_test_...`)
- `GOOGLE_CLIENT_ID` (Optional: Google OAuth Client ID)
- `GOOGLE_CLIENT_SECRET` (Optional: Google OAuth Client Secret)

## Test Credentials (After Running Server Seed)
| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@bechedaw.com` | `Password123` |
| Approved Seller | `seller@bechedaw.com` | `Password123` |
| Buyer (User) | `buyer@bechedaw.com` | `Password123` |

## NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `tailwindcss`, `@tailwindcss/postcss`, `clsx`, `tailwind-merge`
- `framer-motion`
- `lucide-react`
- `recharts`
- `sonner`
- `jspdf`

## Scripts
```bash
npm run dev        # Start Next.js development server
npm run build      # Build production Next.js bundle
npm start          # Start production server
npm run typecheck  # Run TypeScript type checker
npm run lint       # Run Next.js ESLint
```
