# Dreams Period Panties

A full-stack storefront built with React, Node.js/Express and PostgreSQL. The frontend lives in `client` and the API/database setup lives in `server`.

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL 13 or newer

## Set up PostgreSQL

Using a PostgreSQL role permitted to create databases, create a local database, for example:

```powershell
createdb dreams_sanitary
```

Copy `server/.env.example` to `server/.env` and set `DATABASE_URL` to your PostgreSQL connection string. SMTP is supported for environments that allow outbound SMTP; for Gmail, use `SMTP_HOST=smtp.gmail.com`, port `587`, `SMTP_SECURE=false` and `SMTP_REQUIRE_TLS=true` (STARTTLS), plus a Google App Password (never your regular Gmail password). For Render deployments where SMTP connections time out, use the HTTPS Resend provider instead: create a Resend API key, verify your sending domain with Resend, then set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM_NAME`, `EMAIL_FROM` (a verified sender address) and `EMAIL_TO` in the Render service's environment settings. Keep credentials in `server/.env` or the hosting provider's secret environment settings, never in frontend code or source control. Add your MegaPay credentials as `MEGAPAY_API_KEY` and `MEGAPAY_EMAIL`; the API initializes its tables and inserts/updates the three catalogue entries when it starts.

Set `SUPPORT_DASHBOARD_PASSWORD` to a unique password of at least 12 characters and `SUPPORT_SESSION_SECRET` to a separate random secret of at least 32 characters (generate one with `node -p "require('node:crypto').randomBytes(32).toString('base64url')"`). Keep both in the API's secret environment settings; the server will not start until these are configured. Customers can use the purple **Live Support** launcher; team members sign in at `/support/inbox` with the shared password. New customer messages are stored in PostgreSQL and notify `EMAIL_TO`; agents reply from the inbox, and new replies appear in Live Support within a few seconds. This inbox is separate from WhatsApp. Set `SUPPORT_DASHBOARD_URL` to the public inbox URL if the deployment uses a different domain. The dashboard signs agents out after eight hours.

In your MegaPay account, set the webhook URL to `https://<your-public-api-domain>/api/payments/megapay/callback`. The API must be deployed on a publicly reachable HTTPS domain for MegaPay to send payment results. The server verifies successful callbacks using MegaPay's transaction-status endpoint before marking an order paid, and also polls pending STK requests so a missed callback does not leave a paid order pending.

Form success means the submission and email notification were committed to the database outbox; delivery happens asynchronously. The server verifies SMTP at startup, or sends Resend mail over HTTPS, and retries queued messages after delivery errors. After switching to Resend, check Render logs for successful API deliveries; pending queued messages are released for delivery.

The configured MegaPay key is used for live payment requests. Do not test checkout with a real customer's number; make a controlled payment with your own phone before opening the site to customers.

## Install and run

From the project root:

```powershell
npm install
npm run dev
```

The React development server runs at `http://localhost:5173`; the API runs at `http://localhost:5000`. Vite forwards `/api` requests to the API. Check `http://localhost:5000/api/health` to verify the API and database connection.

For a production build:

```powershell
npm run build
npm start
```

Run the server's validation tests with `npm test --workspace server`.

The Express server serves `client/dist` after the frontend is built. For Netlify, build the client and publish `client/dist`; `client/public/_redirects` rewrites direct page requests to the SPA entry point so refreshing a client-side route works. The Netlify storefront calls the Render API at `https://dream-sanitary.onrender.com` by default; set Netlify's `VITE_API_BASE_URL` if the API URL changes. When the client and API are hosted separately, `CLIENT_ORIGIN` accepts comma-separated frontend origins; the production Dreams domain is allowed by default.

## What is included

- Responsive React storefront with product details, cart and M-Pesa STK checkout through MegaPay.
- Express API with product catalogue, contact/wholesale enquiries, MegaPay payment initiation, webhook verification and payment-status endpoints.
- Branded HTML emails with a plain-text fallback for contact and wholesale enquiries, newsletter subscribers, first-order promotion signups, order receipts and payment updates. Eligible new customers receive 7% off their first order automatically when they check out using their subscribed email or phone number. After an STK request is accepted, the customer and business receive the complete order summary and pending-payment status. Both parties receive a payment confirmation only after MegaPay verifies payment, or a failure/cancellation notice if it does not complete.
- M-Pesa payments are initiated server-side, and orders remain awaiting payment until MegaPay's transaction status is verified. Confirmed cancellations are stored as `cancelled`/`payment_cancelled` and shown distinctly at checkout; failed or cancelled STK requests never mark orders paid.
- PostgreSQL schema for catalogue entries, orders, order items, payments, newsletter subscribers and enquiries.
- Product imagery supplied in `Dreams Sanitary Images`.
- The temporary KSh 1 M/L test item has been removed. Its database catalogue row is deactivated on server startup while preserving existing order history.
- Educational journal, FAQ, sizing, product-use, delivery, returns, privacy and terms pages.

Checkout shows product line totals, delivery fee and the full order total before payment. The server calculates the delivery fee from the selected zone and requests M-Pesa payment for the server-calculated product subtotal plus delivery. Delivery fees are free in Nairobi CBD, KSh 300 in other Nairobi areas, KSh 350 in the listed Nairobi Metropolitan areas and KSh 400 elsewhere in Kenya. Expected delivery is 1–2 business days. The application never asks for or stores a customer's M-Pesa PIN.

## Before publishing

The supplied content is an editorial brief, not verification of current business operations. Confirm prices, product specifications, pack quantities, manufacturer sizing measurements, stock, delivery areas/fees, return terms, support channels, legal policies and all claims before launch. The M/L and L/XL pack quantities and the official size measurements are intentionally not invented. Customer contact information is not displayed until verified.

Have the privacy and terms pages reviewed against actual business practices and applicable Kenyan requirements. Order, payment, enquiry, Live Support conversation, newsletter subscription and pending email notification data is stored in PostgreSQL; restrict database access, configure backups and establish appropriate retention/access procedures before using real customer information.

## SEO and search visibility

The client prerenders every URL in `client/public/sitemap.xml` during `npm run build --workspace client`. Each listed route gets its own HTML document with the rendered page content, title, description, canonical URL and social-sharing metadata before JavaScript runs. Product pages also include product structured data. The cart, support inbox and unknown-page views remain `noindex` and are not listed in the sitemap. Keep the sitemap in sync when public routes or journal articles change; the build fails if a listed page has no indexable route metadata.

### Google Analytics 4

The storefront is connected to GA4 Measurement ID `G-Q17ZKHW7BX`. It sends a page view on initial load and on React Router navigation. After deploying the client, open `https://dreamsanitary.com`, then check **Reports → Realtime** in the matching GA4 property; allow a few minutes and disable ad blockers or tracking protection if the visit does not appear. Test internal navigation as well as the home page. Review the Privacy Policy and confirm any cookie-consent requirements for your visitors and jurisdictions before launch.

These launch steps still require the live domain and verified business accounts:

- Confirm the preferred domain (including whether `www` redirects to the canonical domain), HTTPS, and that production hosting serves the SPA routes and public SEO files correctly.
- Verify the site in Google Search Console and Bing Webmaster Tools, submit `https://dreamsanitary.com/sitemap.xml`, and use URL Inspection on the shop, size guide, product, postpartum and journal pages. Request recrawling after deployment, then check the indexing reports for crawl errors or pages discovered but not indexed; submission does not guarantee inclusion or rankings.
- Keep the eligible Google Business Profile and Bing Places listing accurate. Verify the business name, customer-facing address or service area, category, phone, hours and photos; do not publish an unverified address.
- Review every product, sizing, price, delivery, health and availability statement against current packaging and operations. Structured product prices must match the live catalogue.
- Keep the two branded searches connected: the homepage identifies “Dreams Period Panties” as the brand and “Dreams Sanitary Panties” as an alternate name. Core query coverage belongs on relevant pages, not as a keyword list: product/price queries on the shop and product pages; Nairobi and retailer queries on Where to Buy; buying, comparison and sizing questions in the journal and size guide; postpartum queries on postpartum guidance; wholesale/distributor queries on Wholesale. Search engines choose whether to show and rank each URL.
- The Google Business Profile is verified and managed, and customers visit a business location. Keep the public profile and website details consistent (business name, website, phone, customer-facing address, opening hours, categories and photos); do not add an address to schema unless it is confirmed as the correct public location.
- Merchant Center is set up, but Shopping ads are not confirmed active. Check that the product feed is approved, uses the same prices and availability as the site, and has accurate shipping and landing-page details. Free product listings may be available; sponsored product placements require an active Google Ads campaign and budget and do not improve organic ranking.
- Use performance phrases such as “heavy flow,” “overnight,” “leak-proof” and “high waist” only where the current product packaging and substantiated specifications support them. Do not create near-duplicate landing pages for every keyword variation.
- Link the website from official Instagram, Facebook, TikTok and LinkedIn profiles, and link those profiles back to the website. Add confirmed profile URLs to the site's social metadata only after verifying ownership; never guess handles or add unclaimed accounts.
- Build off-site authority gradually through accurate retailer listings, relevant Kenyan women's-health and retail partnerships, useful expert-reviewed content, and genuine customer reviews. Do not buy links or reviews. Search sitelinks, local panels, rankings and rich results are selected by search platforms; markup and setup cannot guarantee them.

If an outdated job-board listing exposes `care@dreamsanitary.com`, update or remove that listing at its source; the website cannot control third-party snippets. Keep the public contact page and business directory details consistent so search engines can associate the address with the brand.
