# Dreams Sanitary Panties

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

Copy `server/.env.example` to `server/.env` and set `DATABASE_URL` to your PostgreSQL connection string. The API initializes its tables and inserts/updates the three catalogue entries when it starts.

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

The Express server serves `client/dist` after the frontend is built. Set `CLIENT_ORIGIN` to the deployed frontend origin when the client and API are hosted separately.

## What is included

- Responsive React storefront with product details, cart and order-request checkout.
- Express API with product catalogue, contact/wholesale enquiries and order-request endpoints.
- PostgreSQL schema for catalogue entries, orders, order items and enquiries.
- Product imagery supplied in `Dreams Sanitary Images`.
- Educational journal, FAQ, sizing, product-use, delivery, returns, privacy and terms pages.

Checkout records an **order request**, not a paid or confirmed order. The server calculates the product subtotal using database prices and does not collect payment credentials. Dreams must confirm stock, delivery charges, fulfilment and payment arrangements with the customer.

## Before publishing

The supplied content is an editorial brief, not verification of current business operations. Confirm prices, product specifications, pack quantities, manufacturer sizing measurements, stock, delivery areas/fees, return terms, support channels, legal policies and all claims before launch. The M/L and L/XL pack quantities and the official size measurements are intentionally not invented. Customer contact information is not displayed until verified.

Have the privacy and terms pages reviewed against actual business practices and applicable Kenyan requirements. The order and enquiry data is stored in PostgreSQL; restrict database access, configure backups and establish appropriate retention/access procedures before using real customer information.
