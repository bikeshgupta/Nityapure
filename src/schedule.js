// Calendar keys are civil dates. Do day arithmetic in UTC to avoid DST changes.
const DAY = 86400000;
export function today() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = (k) => parts.find((p) => p.type === k).value;
  return [value("year"), value("month"), value("day")].join("-");
}
export const shift = (date, n) =>
  new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
export const format = (date, opts = { day: "numeric", month: "short" }) =>
  new Date(date).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
export const weekday = (d) => new Date(d).getUTCDay();
export const sum = (lines) => lines.reduce((a, i) => a + i.qty * i.price, 0);
export const vacation = (u, date) =>
  u.breaks.some((b) => date >= b.start && date <= b.end);
export function due(u, date) {
  return u.plans.filter(
    (p) =>
      !p.paused &&
      date >= p.start &&
      (!p.end || date <= p.end) &&
      (p.frequency === "Daily" ||
        (p.frequency === "Alternate days" &&
          ((Date.parse(date) - Date.parse(p.start)) / DAY) % 2 === 0) ||
        (p.frequency === "Weekly" && p.days.includes(weekday(date)))),
  );
}
export function transact(u, amount, label, date) {
  return {
    ...u,
    balance: u.balance + amount,
    ledger: [{ amount, label, date }, ...u.ledger],
  };
}
// One-time orders are already paid. Vacation only affects recurring deliveries.
export function forecast(u, now, until) {
  let funds = u.balance,
    short = null,
    last = null,
    count = 0;
  const calendar = {};
  for (const o of u.orders) {
    if (!o.date) continue;
    const day = (calendar[o.date] ??= {
      lines: [],
      state:
        o.status === "Delivered"
          ? "delivered"
          : o.status === "Missed"
            ? "missed"
            : "covered",
    });
    if (o.status !== "Missed") {
      day.lines.push(...o.lines);
      day.state = o.status === "Delivered" ? "delivered" : "covered";
    }
  }
  for (let d = shift(now, 1); d <= until; d = shift(d, 1)) {
    const plans = due(u, d),
      off = vacation(u, d),
      cost = off ? 0 : sum(plans);
    const lines = calendar[d]?.lines || [];
    if (cost > funds && !short) short = d;
    if (cost && !short) {
      funds -= cost;
      last = d;
      count++;
    }
    const state =
      cost && short
        ? "short"
        : cost || lines.length
          ? "covered"
          : off
            ? "away"
            : "empty";
    calendar[d] = {
      state,
      lines: off ? lines : [...lines, ...plans],
      cost,
      off,
      funds,
    };
  }
  return { calendar, short, last, count };
}
// Simulate the morning delivery on the first visit after the date changes.
export function settle(u, now) {
  if (u.processed >= now) return u;
  let next = {
    ...u,
    processed: now,
    orders: u.orders.map((o) =>
      o.status === "Paid" && o.date <= now ? { ...o, status: "Delivered" } : o,
    ),
  };
  const { calendar } = forecast(u, u.processed, now);
  for (let date = shift(u.processed, 1); date <= now; date = shift(date, 1)) {
    const day = calendar[date];
    if (!day.cost) continue;
    const paid = day.state === "covered";
    if (paid) next = transact(next, -day.cost, "Subscription delivery", date);
    next.orders.unshift({
      date,
      lines: due(u, date),
      status: paid ? "Delivered" : "Missed",
      method: "Wallet",
      address: u.address,
    });
  }
  return next;
}
