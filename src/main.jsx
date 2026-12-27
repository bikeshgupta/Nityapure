import React, { useState, useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Menu,
  Wallet,
  ShoppingBag,
  MapPin,
  ChevronRight,
  ChevronDown,
  Package,
  CalendarDays,
  CalendarClock,
  Palmtree,
  Gift,
  UserRound,
  LogOut,
  LogIn,
  Plus,
  Minus,
  X,
  Check,
  Clock3,
  Repeat2,
  Copy,
  House,
  ArrowRight,
  Sun,
  Leaf,
  Sunrise,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { products, item, line } from "./catalog";
import { account, restore, key } from "./accounts";
import {
  today,
  shift,
  format,
  sum,
  forecast,
  settle,
  transact,
} from "./schedule";
import { Calendar, Lines } from "./Calendar";
import { PlanForm, Vacation } from "./Plans";
function Brand() {
  return (
    <div className="brand">
      <svg width="27" height="32" viewBox="0 0 40 46">
        <path
          fill="#00866b"
          d="M20 1C16 11 2 17 2 28a18 17 0 0036 0C38 18 25 10 20 1"
        />
        <path fill="#bdee97" d="M19 37Q18 18 33 18Q32 32 19 37" />
        <path fill="white" d="M18 37Q7 34 7 23Q17 24 18 37" />
      </svg>
      NityaPure
    </div>
  );
}
function Panel({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={title === "Menu" ? "drawer" : ""}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onCancel={close}
    >
      <section>
        <div className="row top">
          {title === "Menu" ? <Brand /> : <h2>{title}</h2>}
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function Step({ value, set, min = 0 }) {
  return (
    <div className="step">
      <button
        disabled={value <= min}
        aria-label="Decrease quantity"
        onClick={() => set(value - 1)}
      >
        <Minus />
      </button>
      <b key={value}>{value}</b>
      <button
        disabled={value >= 99}
        aria-label="Increase quantity"
        onClick={() => set(value + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
const links = [
  ["Home", House],
  ["My profile", UserRound],
  ["Delivery calendar", CalendarDays],
  ["Subscriptions", CalendarClock],
  ["Vacation", Palmtree],
  ["Orders", Package],
  ["Wallet", Wallet],
  ["Refer & earn", Gift],
];
function merge(cart, extra) {
  const result = new Map(cart.map((i) => [i.id, i]));
  for (const i of extra)
    result.set(i.id, line(i.id, i.qty + (result.get(i.id)?.qty || 0)));
  return [...result.values()];
}
function App() {
  const [now, setNow] = useState(today),
    tomorrow = shift(now, 1);
  const [db, save] = useState(() => restore(now)),
    [panel, show] = useState(""),
    [notice, msg] = useState(""),
    [target, setTarget] = useState(""),
    [auth, setAuth] = useState(null),
    [date, select] = useState(tomorrow),
    [draft, edit] = useState(null),
    [pay, method] = useState("Wallet"),
    [when, setWhen] = useState(tomorrow),
    [memoryOnly, lost] = useState(false);
  const user = db.users[db.session],
    cart = user ? user.cart : db.guest;
  const total = sum(cart),
    n = cart.reduce((a, i) => a + i.qty, 0);
  const report = useMemo(
    () =>
      forecast(
        user || { balance: 0, orders: [], plans: [], breaks: [] },
        now,
        [shift(now, 400), date.slice(0, 8) + "31"].sort().at(-1),
      ),
    [user, now, date],
  );
  const next = report.calendar[tomorrow],
    active =
      user?.plans.filter((p) => !p.paused && (!p.end || p.end >= tomorrow))
        .length || 0;
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(db));
    } catch {
      lost(true);
    }
  }, [db]);
  useEffect(() => {
    const tick = () => {
      const d = today();
      if (d !== now) {
        setNow(d);
        select(shift(d, 1));
        setWhen(shift(d, 1));
        save((db) =>
          db.session
            ? {
                ...db,
                users: {
                  ...db.users,
                  [db.session]: settle(db.users[db.session], d),
                },
              }
            : db,
        );
      }
    };
    const id = setInterval(tick, 30000);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", tick);
    };
  }, [now]);
  const update = (changes) =>
    save({
      ...db,
      users: { ...db.users, [db.session]: { ...user, ...changes } },
    });
  function open(name = "") {
    msg("");
    if (
      !user &&
      [
        "My profile",
        "Orders",
        "Wallet",
        "Refer & earn",
        "Vacation",
        "Subscriptions",
        "New subscription",
        "Checkout",
      ].includes(name)
    ) {
      setTarget(name);
      show("Log in");
      return;
    }
    show(name);
  }
  function change(id, qty) {
    const list = cart.filter((l) => l.id !== id);
    if (qty) list.push(line(id, qty));
    if (user) update({ cart: list });
    else save({ ...db, guest: list });
  }
  function subscribe(id = "half") {
    edit({
      id,
      qty: 1,
      start: tomorrow,
      end: "",
      frequency: "Daily",
      days: [],
    });
    open("New subscription");
  }
  function viewDay() {
    select(tomorrow);
    open("Delivery calendar");
  }
  function login(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (panel !== "Verify mobile") {
      if (panel === "Log in" && !db.users[data.phone])
        return msg("No account found. Sign up first.");
      if (panel === "Sign up" && db.users[data.phone])
        return msg("Number already registered. Log in instead.");
      if (panel === "Sign up" && !data.name.trim())
        return msg("Please enter a name.");
      const code = data.code?.trim().toUpperCase();
      const friend =
        code && Object.keys(db.users).find((id) => db.users[id].code === code);
      if (code && !friend && code !== "PURE50")
        return msg("Unknown code. Try PURE50.");
      setAuth({ ...data, friend, code });
      open("Verify mobile");
      return;
    }
    if (data.otp !== "123456") return msg("Enter demo code 123456.");
    enter(auth);
  }
  function enter({ phone, name, friend, code, explore }) {
    const users = { ...db.users };
    let u = users[phone];
    if (!u) {
      u = account(name.trim(), phone, now);
      if (code) u = transact(u, 50, "Welcome credit", now);
      if (friend)
        users[friend] = transact(
          settle(users[friend], now),
          50,
          "Referral bonus",
          now,
        );
    }
    users[phone] = { ...settle(u, now), cart: merge(u.cart, db.guest) };
    save({ users, guest: [], session: phone });
    setAuth(null);
    msg("");
    show(explore ? "" : target);
    setTarget("");
  }
  function checkout() {
    method("Wallet");
    setWhen(tomorrow);
    open("Checkout");
  }
  function purchase(e) {
    e.preventDefault();
    const address = new FormData(e.target).get("address").trim();
    if (!address || when < tomorrow || !total)
      return msg("Check your address, cart and delivery date.");
    if (pay === "Wallet" && total > user.balance)
      return msg("Not enough funds. Choose demo UPI or add funds.");
    const order = {
      date: when,
      address,
      lines: cart,
      method: pay,
      status: "Paid",
    };
    update({
      ...(pay === "Wallet"
        ? transact(user, -total, "One-time order", now)
        : user),
      cart: [],
      orders: [order, ...user.orders],
      address,
    });
    select(when);
    open("Order confirmed");
  }
  const hour = Number(
    new Date().toLocaleString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23",
    }),
  );
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const calendarProps = { now, date, select, open, report };
  return (
    <>
      <header>
        <div className="bar wrap">
          <button
            className="icon menu"
            aria-label="Open menu"
            onClick={() => open("Menu")}
          >
            <Menu />
          </button>
          <Brand />
          <button className="address" onClick={() => open("My profile")}>
            <MapPin />
            {user?.city || "Bengaluru"}
            <ChevronDown />
          </button>
          <button
            className="wallet"
            aria-label="Wallet"
            onClick={() =>
              user ? open("Wallet") : (setTarget(""), open("Log in"))
            }
          >
            <Wallet />
            {user ? "₹" + user.balance.toLocaleString("en-IN") : "Log in"}
          </button>
          <button
            className="icon basket"
            aria-label="Cart"
            onClick={() => open("Your cart")}
          >
            <ShoppingBag />
            {n > 0 && <b>{n}</b>}
          </button>
        </div>
      </header>
      <main className="wrap">
        {memoryOnly && (
          <p>Browser storage unavailable. Changes will last until reload.</p>
        )}
        <div className="welcome row">
          <div>
            <h1>
              {user
                ? greeting + ", " + user.name.split(" ")[0]
                : "Welcome to NityaPure"}{" "}
              <Sun />
            </h1>
            <button
              className="mobileAddress"
              onClick={() => open("My profile")}
            >
              <MapPin />
              {user?.city || "Bengaluru"}
              <ChevronDown />
            </button>
          </div>
          <div className="tools">
            {!user && db.users["9000000000"]?.code === "PURE50" && (
              <button
                onClick={() => {
                  setTarget("");
                  enter({ phone: "9000000000", explore: true });
                }}
              >
                Try demo
              </button>
            )}
            <button onClick={() => open("Subscriptions")}>
              <Repeat2 />
              {user ? active : ""} {user && <span>active </span>}
              {active === 1 ? "subscription" : "subscriptions"}
            </button>
            <button onClick={() => open("Vacation")}>
              <Palmtree />
              Vacation
            </button>
          </div>
        </div>
        <div className="dashboard">
          <section className="hero">
            <div className="kicker">
              <Sunrise />
              Tomorrow’s delivery
            </div>
            <h2>
              {format(tomorrow, {
                weekday: "short",
                month: "long",
                day: "numeric",
              })}
            </h2>
            <div className="slot">
              <Clock3 />
              6–8 AM
            </div>
            <div className="shipment">
              {next.lines.length ? (
                <>
                  <strong>
                    {next.lines[0].qty} × {item(next.lines[0].id).title}
                  </strong>{" "}
                  · {item(next.lines[0].id).size}
                  {next.lines.length > 1
                    ? " + " + (next.lines.length - 1) + " more"
                    : ""}
                </>
              ) : next.off ? (
                "On vacation"
              ) : user ? (
                "No delivery scheduled"
              ) : (
                "Sign in to see your schedule"
              )}
            </div>
            <button
              className="heroAction"
              onClick={() =>
                next.state === "short"
                  ? open("Wallet")
                  : next.lines.length
                    ? viewDay()
                    : next.off
                      ? open("Vacation")
                      : subscribe()
              }
            >
              {next.state === "short"
                ? "Top up wallet"
                : next.lines.length
                  ? "View delivery"
                  : next.off
                    ? "Manage vacation"
                    : "Start a subscription"}
              <ArrowRight />
            </button>
          </section>
          <section className="calendar">
            <Calendar {...calendarProps} />
          </section>
        </div>
        <div className="shopHead row">
          <h2>Shop essentials</h2>
          <span>
            <Leaf />
            Farm fresh
          </span>
        </div>
        <div className="grid">
          {products.map((p) => {
            const qty = cart.find((i) => i.id === p.id)?.qty || 0;
            return (
              <article
                key={p.id}
                aria-label={p.title + " " + p.size}
                className={p.soon ? "soon" : ""}
              >
                <div className="photo">
                  <span>{p.size}</span>
                  <img
                    src={p.image}
                    alt=""
                    style={{ height: (p.scale || 1) * 88 + "%" }}
                  />
                </div>
                <div className="info">
                  <h3>{p.title}</h3>
                  {p.soon ? (
                    <small>Coming soon</small>
                  ) : (
                    <>
                      <div className="row price">
                        <strong>₹{p.price}</strong>
                        {qty ? (
                          <Step value={qty} set={(v) => change(p.id, v)} />
                        ) : (
                          <button
                            className="add"
                            aria-label={"Add " + p.size + " to cart"}
                            onClick={() => change(p.id, 1)}
                          >
                            <Plus />
                            Add
                          </button>
                        )}
                      </div>
                      <button
                        className="subscribe"
                        onClick={() => subscribe(p.id)}
                      >
                        <Repeat2 />
                        Subscribe
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <footer> NityaPure · Demo store · Simulated payments</footer>
      </main>
      {n > 0 && (
        <div className="dock">
          <button onClick={() => open("Your cart")}>
            <ShoppingBag />
            {n} {n === 1 ? "item" : "items"} · ₹{total}
            <ChevronRight />
          </button>
          <button onClick={checkout}>
            Buy now <ArrowRight />
          </button>
        </div>
      )}
      {panel && (
        <Panel key={panel} title={panel} close={() => open()}>
          {panel === "Menu" && (
            <>
              <button className="identity" onClick={() => open("My profile")}>
                <b>{user?.name[0] || <UserRound />}</b>
                <div>
                  {user?.name || "Guest"}
                  <small>
                    {user ? "+91 " + user.phone : "Log in or create account"}
                  </small>
                </div>
                <ChevronRight />
              </button>
              {links.map(([name, Icon]) => (
                <button
                  key={name}
                  className="nav"
                  onClick={() => {
                    if (name === "Home") {
                      open();
                      window.scrollTo(0, 0);
                    } else if (name === "Delivery calendar") viewDay();
                    else open(name);
                  }}
                >
                  <Icon />
                  {name}
                  <ChevronRight />
                </button>
              ))}
              <button
                className="nav"
                onClick={() => {
                  if (user) {
                    setTarget("");
                    save({ ...db, session: "" });
                    select(tomorrow);
                    open();
                  } else {
                    setTarget("");
                    open("Log in");
                  }
                }}
              >
                {user ? (
                  <>
                    <LogOut />
                    Log out
                  </>
                ) : (
                  <>
                    <LogIn />
                    Log in
                  </>
                )}
              </button>
            </>
          )}
          {panel === "Delivery calendar" && (
            <Calendar full {...calendarProps} />
          )}
          {panel === "Your cart" &&
            (cart.length ? (
              <>
                {cart.map((l) => (
                  <div className="line" key={l.id}>
                    <img className="mini" src={item(l.id).image} alt="" />
                    <div>
                      {item(l.id).title}
                      <small>
                        {item(l.id).size} · ₹{l.price * l.qty}
                      </small>
                    </div>
                    <Step value={l.qty} set={(v) => change(l.id, v)} />
                  </div>
                ))}
                <button className="primary" onClick={checkout}>
                  Buy now · ₹{total}
                </button>
              </>
            ) : (
              <p>Your cart is empty.</p>
            ))}
          {panel === "Checkout" && (
            <form onSubmit={purchase}>
              <Lines lines={cart} />
              <label>
                Delivery day · 6–8 AM
                <input
                  required
                  type="date"
                  min={tomorrow}
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                />
              </label>
              <label>
                Delivery address
                <input
                  required
                  name="address"
                  defaultValue={user.address}
                  placeholder="Use a sample address"
                />
              </label>
              <label>
                Payment
                <select value={pay} onChange={(e) => method(e.target.value)}>
                  <option value="Wallet">Wallet · ₹{user.balance}</option>
                  <option>Demo UPI</option>
                </select>
              </label>
              <small>Demo payment only. No money will be charged.</small>
              <button className="primary">Confirm order · ₹{total}</button>
            </form>
          )}
          {panel === "Order confirmed" && (
            <>
              <div className="success">
                <Check />
                Paid · ₹{sum(user.orders[0].lines)}
              </div>
              <p>Delivery on {format(when)}, 6–8 AM</p>
              <button
                className="primary"
                onClick={() => open("Delivery calendar")}
              >
                View on calendar
              </button>
            </>
          )}
          {panel === "Subscriptions" && (
            <>
              <p>{active} active · Wallet debited on delivery days</p>
              {user.plans.map((p) => (
                <div className="block" key={p.key}>
                  <div className="row">
                    <strong>
                      {p.qty} × {item(p.id).title} · {item(p.id).size}
                    </strong>
                    <b>₹{p.qty * p.price}</b>
                  </div>
                  <p>
                    {p.paused ? "Paused · " : ""}
                    {p.frequency} · {format(p.start)}
                    {p.end ? " – " + format(p.end) : " onwards"}
                  </p>
                  <div className="actions">
                    <button
                      onClick={() => {
                        edit(p);
                        open("Edit subscription");
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        update({
                          plans: user.plans.map((x) =>
                            x.key === p.key ? { ...x, paused: !x.paused } : x,
                          ),
                        })
                      }
                    >
                      {p.paused ? "Resume" : "Pause"}
                    </button>
                    <button
                      onClick={() => {
                        edit(p);
                        open("Cancel subscription?");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
              <button className="primary" onClick={() => subscribe()}>
                New subscription
              </button>
              <button className="secondary" onClick={viewDay}>
                See calendar
              </button>
            </>
          )}
          {panel === "Cancel subscription?" && (
            <>
              <p>
                {item(draft.id).title} · {item(draft.id).size} ·{" "}
                {draft.frequency}
              </p>
              <button
                className="primary"
                onClick={() => {
                  update({
                    plans: user.plans.filter((p) => p.key !== draft.key),
                  });
                  open("Subscriptions");
                }}
              >
                Confirm cancellation
              </button>
            </>
          )}
          {["New subscription", "Edit subscription"].includes(panel) && (
            <PlanForm
              {...{ draft, tomorrow, user, update, open, select, Step }}
            />
          )}
          {panel === "Vacation" && (
            <Vacation {...{ user, tomorrow, update, viewDay }} />
          )}
          {panel === "Wallet" && (
            <>
              <div className="balance">
                <small>Available balance</small>₹
                {user.balance.toLocaleString("en-IN")}
                <small>
                  {report.short
                    ? "Next top-up needed by " + format(report.short)
                    : "Demo wallet"}
                </small>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amount = Number(new FormData(e.target).get("amount"));
                  if (amount > 0 && Number.isInteger(amount))
                    update(transact(user, amount, "Demo top-up", now));
                }}
              >
                <label>
                  Top-up amount (₹)
                  <input
                    type="number"
                    name="amount"
                    min="1"
                    max="10000"
                    required
                    defaultValue="1000"
                  />
                </label>
                <button className="primary">Add demo funds</button>
              </form>
              <button
                className="secondary"
                onClick={() => {
                  select(report.short || tomorrow);
                  open("Delivery calendar");
                }}
              >
                View coverage
              </button>
              {user.ledger.map((t, i) => (
                <div key={i} className="line">
                  <div>
                    {t.label}
                    <small>{t.date && format(t.date)}</small>
                  </div>
                  <strong>
                    {t.amount > 0 ? "+" : "−"}₹{Math.abs(t.amount)}
                  </strong>
                </div>
              ))}
            </>
          )}
          {panel === "Orders" && (
            <>
              {!user.orders.length && !user.legacy?.length && (
                <p>No orders yet.</p>
              )}
              {user.orders.map((o, i) => (
                <div key={i} className="block">
                  <div className="row">
                    <strong>
                      {format(o.date, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </strong>
                    <span className={"badge " + o.status.toLowerCase()}>
                      {o.status}
                    </span>
                  </div>
                  <Lines lines={o.lines} />
                  <small>
                    {o.method} · {o.address}
                  </small>
                </div>
              ))}
              {user.legacy?.map((o, i) => (
                <div key={i} className="block">
                  {o.date} · {o.pay} · ₹{o.total}
                  <small>{o.address}</small>
                </div>
              ))}
            </>
          )}
          {panel === "My profile" && (
            <>
              <div className="identity">
                <b>{user.name[0]}</b>
                <div>
                  {user.name}
                  <small>
                    +91 {user.phone} · {active} active plans
                  </small>
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    [...new FormData(e.target)].map(([k, v]) => [k, v.trim()]),
                  );
                  if (!data.name || !data.address || !data.city)
                    return msg("Please complete your details.");
                  update(data);
                  open();
                }}
              >
                {["name", "email", "city", "address"].map((k) => (
                  <label key={k}>
                    {
                      {
                        name: "Full name",
                        email: "Email (optional)",
                        city: "City",
                        address: "Default delivery address",
                      }[k]
                    }
                    <input
                      name={k}
                      defaultValue={user[k]}
                      type={k === "email" ? "email" : "text"}
                      required={k !== "email"}
                      maxLength={k === "address" ? 200 : 55}
                    />
                  </label>
                ))}
                <small>Use fictional details for this demo.</small>
                <button className="primary">Save profile</button>
              </form>
              <button className="secondary" onClick={() => open("Orders")}>
                Order history
              </button>
            </>
          )}
          {panel === "Refer & earn" && (
            <>
              <p>
                Both accounts get ₹50 when a friend signs up with your code in
                this browser.
              </p>
              <div className="balance">{user.code}</div>
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(user.code);
                    msg("Code copied");
                  } catch {
                    msg("Select the code above to copy.");
                  }
                }}
              >
                <Copy />
                Copy code
              </button>
            </>
          )}
          {["Log in", "Sign up", "Verify mobile"].includes(panel) && (
            <form onSubmit={login}>
              {panel === "Verify mobile" ? (
                <>
                  <p>
                    Use demo OTP 123456 for +91 {auth.phone}. No SMS is sent.
                  </p>
                  <label>
                    Demo OTP
                    <input
                      name="otp"
                      inputMode="numeric"
                      required
                      maxLength={6}
                    />
                  </label>
                </>
              ) : (
                <>
                  <p>Use a fictional 10-digit number for this demo.</p>
                  {panel === "Sign up" && (
                    <label>
                      Name
                      <input name="name" required maxLength={40} />
                    </label>
                  )}
                  <label>
                    Mobile number
                    <input
                      name="phone"
                      inputMode="numeric"
                      required
                      pattern="[0-9]{10}"
                      maxLength={10}
                    />
                  </label>
                  {panel === "Sign up" && (
                    <label>
                      Referral code (optional)
                      <input name="code" placeholder="PURE50" />
                    </label>
                  )}
                </>
              )}
              <button className="primary">
                {panel === "Verify mobile" ? "Verify & continue" : "Continue"}
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => open(panel === "Log in" ? "Sign up" : "Log in")}
              >
                {panel === "Log in" ? "Create an account" : "Back to login"}
              </button>
              {db.users["9000000000"]?.code === "PURE50" && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => enter({ phone: "9000000000" })}
                >
                  Explore demo account
                </button>
              )}
            </form>
          )}
          {notice && <p role="status">{notice}</p>}
        </Panel>
      )}
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
