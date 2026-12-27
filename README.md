# NityaPure

Responsive React storefront demo. Use Node 22.12+ or 24 and run `npm ci` followed by `npm run dev`. Use `npm run build` for a portable dist/index.html. Run `npx playwright install chromium` and then `npm test` for the browser checks. Alternatively set CHROME to a local Chromium executable.

Use a fictional 10-digit phone number and a sample address. Sign up first, with optional PURE50 for ₹50. Use Wallet to add test funds. Log out through Profile and register another number with the first account's referral code to test both rewards on the same origin and browser.

All data is simulated, stored locally under np-v1, and editable by the browser user. Anyone with the demo number can access that local profile. Clear site data to reset. No backend, OTP, payments or deliveries. Before public use, implement authenticated sessions, server-side catalog, order validation and payment and referral ledgers. Verify prices, delivery promises and product claims.

## Catalog

Add a photo in src, import it in src/catalog.js and append a product using the existing shape. Give each product a stable unique id and each variant a unique id within the product. Prices use whole rupees. A selector appears automatically for multiple products. Use a transparent square photo for the floating product. Optional variant.photo overrides the default image. Customize the size icon and feature illustrations in main.jsx for non-dairy products. The scenic background lives in src/sky.webp.
