import { chromium } from "playwright";
import assert from "node:assert/strict";
import { today, shift, forecast, settle, weekday } from "./src/schedule.js";
const now = today(),
  d = (n) => shift(now, n);
const sample = {
  processed: now,
  balance: 1000,
  plans: [
    { start: d(1), frequency: "Alternate days", price: 70, qty: 1 },
    { start: d(2), frequency: "Alternate days", price: 35, qty: 1 },
  ],
  orders: [],
  ledger: [],
  breaks: [],
};
let r = forecast(sample, now, d(40));
assert.equal(r.count, 18);
assert.equal(r.short, d(19));
assert.equal(r.calendar[d(18)].funds, 55);
assert.equal(
  forecast(
    {
      ...sample,
      plans: sample.plans.map((p, i) => ({ ...p, start: d(2 - i) })),
    },
    now,
    d(40),
  ).count,
  19,
);
assert.equal(r.calendar[d(19)].state, "short");
const away = { ...sample, breaks: [{ start: d(1), end: d(2) }] };
assert.equal(forecast(away, now, d(30)).short, d(21));
const processed = settle(away, d(4));
assert.equal(processed.balance, 895);
assert.equal(settle(processed, d(4)).orders.length, 2);
assert.equal(
  forecast(
    {
      ...sample,
      plans: [
        { ...sample.plans[0], frequency: "Weekly", days: [weekday(d(2))] },
      ],
    },
    now,
    d(10),
  ).count,
  2,
);
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(3500);
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1366, 1024, 768, 320, 355, 390]) {
    await p.setViewportSize({ width, height: 844 });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (process.env.SHOTS)
      await p.screenshot({ path: "/tmp/new" + width + ".png", fullPage: true });
  }
  const click = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" }).click();
  const see = (text) => p.getByText(text, { exact: true }).first().waitFor();
  const fill = (name, value) => p.locator("[name=" + name + "]").fill(value);
  const menu = async (name) => {
    await click("Open menu");
    await click(name);
  };
  await see(/Covered through .*18 deliveries/);
  assert.equal(await p.locator(".soon button").count(), 0);
  await click(/Covered through/);
  assert((await p.locator(".month .short.selected").count()) === 1);
  await click("Close");
  await click("View delivery");
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/month.png" });
  await click("Close");
  await click("Add 500 ml to cart");
  await click("Increase quantity");
  await click("Buy now");
  await click("Confirm order · ₹70");
  await click("View on calendar");
  await see("500 ml × 2");
  await click("Close");
  await p.reload();
  await see("₹930");
  await click("Vacation");
  await p.locator("[name=end]").fill(d(2));
  await click("Add vacation");
  await see(/Subscriptions are paused/);
  await click("Close");
  await click("Wallet");
  await click("Add demo funds");
  await click("Close");
  await see("₹1,930");
  await menu("Subscriptions");
  await p.getByText("Pause", { exact: true }).first().click();
  await click("Resume");
  await click("Close");
  await menu("Log out");
  await click("Add 1 L to cart");
  await click("Buy now");
  await click("Create an account");
  await fill("name", "Priya");
  await fill("phone", "9000000123");
  await fill("code", "PURE50");
  await click("Continue");
  await fill("otp", "123456");
  await click("Verify & continue");
  await fill("address", "Test address");
  await click("Confirm order · ₹70");
  await see(/Not enough funds/);
  await p.locator("select").selectOption("Demo UPI");
  await click("Confirm order · ₹70");
  await click("Close");
  for (const [i, id] of ["half", "full"].entries()) {
    await p
      .getByRole("button", { name: "Subscribe", exact: true })
      .nth(i)
      .click();
    await p.getByLabel("Frequency").selectOption("Alternate days");
    await p.getByLabel("Start date").fill(d(i + 1));
    await click("Confirm subscription");
    await click("Close");
  }
  await menu("Subscriptions");
  await see(/2 active · Wallet/);
  await p.getByText("Cancel", { exact: true }).first().click();
  await click("Confirm cancellation");
  await see(/1 active · Wallet/);
  assert.deepEqual(errors, []);
  console.log(
    "Calendar, cart, wallet, guest checkout, referral and plan tests passed",
  );
} finally {
  await browser.close();
}
