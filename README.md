# Bechedaw.com — Community Buy & Sell Marketplace (Client)

**Bechedaw.com** is a full-stack, role-based community marketplace where users can safely buy and sell pre-owned goods with verified sellers, moderated listings, Stripe-secured payments, and an AI-powered shopping assistant.

## Live Site
- **Live URL:** https://bechedaw-marketplace.vercel.app (update with your deployed URL)
- **Server API URL:** https://bechedaw-api.vercel.app (update with your deployed API URL)

## Key Features
- **Three-Role RBAC (`Admin`, `Seller`, `User`):** Powered by BetterAuth + MongoDB Adapter + JWT verification.
- **Verified Seller Onboarding:** Visitors can register as a Seller (pending admin approval) or existing Buyers can apply via the **Become a Seller** workflow.
- **Moderated Listings:** All seller listings enter `pending` status until approved by an Admin.
- **Advanced Search & Filtering:** Backend MongoDB query-operator search, category/price/condition/location filters, sorting, and pagination.
- **Stripe Checkout & Server Verification:** Server-side amount lookup, unique transaction IDs, duplicate payment prevention, and printable order receipts.
- **Bechedaw Assistant (AI):** Google Gemini-powered conversational shopping assistant grounded in live platform listings.
- **MongoDB Aggregation Dashboards:** Real-time analytics and Recharts visualizations for Buyer, Seller, and Admin dashboards.

## Test Credentials (Seeded)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@bechedaw.com` | `Password123` |
| **Seller (Approved)** | `seller@bechedaw.com` | `Password123` |
| **Seller (Pending)** | `pending@bechedaw.com` | `Password123` |
| **Buyer (User)** | `buyer@bechedaw.com` | `Password123` |

## NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`, `tailwindcss`
- `better-auth` (authentication & JWT client plugin)
- `framer-motion` (animations)
- `lucide-react` (icons)
- `recharts` (analytics charts)
- `sonner` (toast notifications)

## Setup
1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL`.
2. Run `npm install`
3. Run `npm run dev` for development or `npm run build && npm start` for production.
