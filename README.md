# NityaPure

Mobile-first grocery storefront and delivery planner built with React and Vite. Use Node 22.12+ or 24. Run `npm ci`, then `npm run dev`. Build with `npm run build`. The output is a portable dist/index.html. Install Chromium with `npx playwright install chromium` then run `npm test`, or set CHROME to a local Chromium executable.

## POC walkthrough

Fresh browser profiles open an example account with 14 past deliveries, ₹1,000, and two alternating plans. Existing np-v1 sessions are imported on this browser. To access the example account, log out via the side menu and choose Try demo. Use fictional information only. All times and day boundaries use India time.

1. Tap the coverage row to jump to the first unfunded date. The example starts with 1 L tomorrow, then 500 ml. Nine pairs cost ₹945. ₹55 remains, short of ₹70 for delivery 19. The reverse sequence funds 19 deliveries. Vacation dates are inclusive and do not shift the alternating pattern.
2. Add or edit plans from Subscriptions. Choose daily, alternate days, or specific weekdays. Subscriptions use the shared profile address and debit the wallet per delivery. The forecast covers at least 400 days. It stops allocating funds at the first shortfall. A fresh projection is made after each simulated day or plan/balance change.
3. Add a one-time purchase. Confirm with demo UPI or wallet. Prepaid orders remain on the calendar during vacations and never debit twice. Dates are simulated as delivered at the next day boundary when the app runs. No courier integration exists.
4. For a new account, use Log out, Log in, Create an account. The demo OTP is 123456. Try PURE50 as the referral code. Referrals and wallet credits only work in the same browser on the same origin.

## Catalog and implementation

Edit src/catalog.js to add a stable unique product ID, image, size, title and positive whole-rupee price. Set soon to true to disable a product. Preserve IDs referenced in saved orders. src/schedule.js handles forecasting and simulated settlement. src/Plans.jsx and src/Calendar.jsx contain the schedule controls. src/accounts.js handles seeding and migration. Data lives in localStorage under np-v2. Clear both np-v1 and np-v2 for a fresh walkthrough.

## Production boundary

This POC has no secure authentication, remote storage or funds transfer. Local data can be modified by the browser user. Do not collect real credentials or addresses. Before a real launch, implement server-side identity verification and authorization, transactional order and wallet records, payment verification, inventory and delivery tracking, auditable scheduled debits and refunds, and multi-device synchronization.
