import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(3000);
  p.on("pageerror", console.error);
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1366, 1024, 768, 320, 390]) {
    await p.setViewportSize({ width, height: 844 });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (process.env.SHOTS)
      await p.screenshot({ path: "/tmp/" + width + ".png" });
  }
  const click = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" }).click();
  const fill = (name, v) => p.locator("input[name=" + name + "]").fill(v);
  const see = (text) => p.getByText(text, { exact: true }).first().waitFor();
  await click(/1 L/);
  await click("Increase quantity");
  await click(/Add to bag/);
  await click("Checkout · ₹170");
  await click(/New here/);
  await fill("phone", "9876543210");
  await fill("name", "Demo");
  await fill("code", "PURE50");
  await click("Sign up");
  await fill("address", "Sample street");
  await p.selectOption("select", "Wallet");
  await click(/Place demo/);
  await see("Check your bag and payment method.");
  await p.selectOption("select", "Cash on delivery");
  await click(/Place demo/);
  await click("View orders");
  await see("2 × Fresh Cow Milk (1 L)");
  await click("Close");
  await click("Wallet");
  await click(/Add ₹100/);
  await click("Close");
  await click(/500 ml/);
  await click(/Add to bag/);
  await click(/Checkout/);
  await p.selectOption("select", "Wallet");
  await click(/Place demo/);
  await see("Order placed");
  await p.reload();
  await click("Wallet");
  assert.match(await p.locator("dialog").innerText(), /₹105/);
  await click("Close");
  await click("Profile");
  await click("Log out");
  await click("Orders");
  await fill("phone", "9876543210");
  await click("Log in");
  await see("1 × Fresh Cow Milk (500 ml)");
  console.log("Responsive and checkout tests passed");
} finally {
  await browser.close();
}
