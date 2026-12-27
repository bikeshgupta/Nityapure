import { line } from "./catalog";
import { shift, settle, sum } from "./schedule";
export const key = "np-v2";
export function account(name, phone, now) {
  return {
    name,
    phone,
    email: "",
    address: "",
    city: "Bengaluru",
    code:
      "NP" +
      crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase(),
    balance: 0,
    ledger: [],
    plans: [],
    breaks: [],
    orders: [],
    cart: [],
    processed: now,
  };
}
export function seed(now) {
  const demo = account("Aarav Sharma", "9000000000", now);
  Object.assign(demo, {
    email: "aarav@example.com",
    address: "A-204, Green Meadows, Whitefield, Bengaluru 560066",
    code: "PURE50",
    balance: 1000,
    plans: ["half", "full"].map((id, i) => ({
      ...line(id),
      key: id,
      frequency: "Alternate days",
      days: [],
      start: shift(now, i - 14),
      end: "",
    })),
  });
  for (let i = 0; i < 14; i++) {
    const date = shift(now, -i),
      lines = [line(i % 2 ? "full" : "half")];
    demo.orders.push({
      date,
      lines,
      method: "Wallet",
      address: demo.address,
      status: "Delivered",
    });
    demo.ledger.push({
      date,
      amount: -sum(lines),
      label: "Subscription delivery",
    });
  }
  demo.ledger.push({
    date: shift(now, -14),
    amount: 1735,
    label: "Demo top-up",
  });
  return { users: { [demo.phone]: demo }, session: demo.phone, guest: [] };
}
export function restore(now) {
  try {
    const db = JSON.parse(localStorage.getItem(key));
    if (db) {
      if (db.session) db.users[db.session] = settle(db.users[db.session], now);
      return db;
    }
    const fresh = seed(now);
    const old = JSON.parse(localStorage.getItem("np-v1"));
    if (old?.users) {
      const cart = (bag) =>
        bag
          .filter((i) => ["half", "full"].includes(i.id))
          .map((i) => line(i.id, i.qty));
      for (const [id, u] of Object.entries(old.users)) {
        fresh.users[id] = {
          ...account(u.name, id, now),
          ...u,
          cart: cart(u.bag),
          ledger: u.history,
          legacy: u.orders,
          orders: [],
        };
      }
      fresh.session = old.session;
      fresh.guest = cart(old.guest);
    }
    return fresh;
  } catch {
    return seed(now);
  }
}
