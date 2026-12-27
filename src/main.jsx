import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Package,
  Wallet,
  Gift,
  MapPin,
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  UserRound,
  Minus,
  Plus,
  Check,
  X,
  Sunrise,
  Leaf,
  Truck,
  Milk,
  Copy,
  LogOut,
  Pause,
  Play,
  Info,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";

import "./style.css";
import { products } from "./catalog";

const initial = { users: {}, session: "", guest: [], location: "Bengaluru" };
const load = () => {
  try {
    return JSON.parse(localStorage.getItem("np-v1")) || initial;
  } catch {
    return initial;
  }
};
function future(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
function Stepper({ value, set, min = 1 }) {
  return (
    <div className="step">
      <button
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => set(value - 1)}
      >
        <Minus />
      </button>
      <span key={value}>{value}</span>
      <button
        aria-label="Increase quantity"
        disabled={value >= 99}
        onClick={() => set(value + 1)}
      >
        <Plus />
      </button>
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
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function Brand() {
  return (
    <div className="brand">
      <svg width="38" height="44" viewBox="0 0 40 46">
        <path
          fill="currentColor"
          d="M20 1C16 11 2 17 2 28a18 17 0 0036 0C38 18 25 10 20 1"
        />
        <path fill="#9ee6ff" d="M19 37Q18 18 33 18Q32 32 19 37" />
        <path fill="white" d="M18 37Q7 34 7 23Q17 24 18 37" />
      </svg>
      NityaPure
    </div>
  );
}
function Showcase({ product, size, inspect }) {
  const [paused, pause] = useState(false);
  return (
    <div className={"scene" + (paused ? " paused" : "")}>
      <div className="air" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ "--n": i }} />
        ))}
      </div>
      <button
        className="model"
        onClick={inspect}
        aria-label="View product details"
      >
        <div key={size} className="switch">
          <img
            className={size ? "large" : ""}
            alt={product.title}
            src={product.variants[size].photo || product.photo}
          />
        </div>
      </button>
      <button
        className="motion"
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  );
}
function App() {
  const [db, save] = useState(load),
    [panel, show] = useState(""),
    [target, redirect] = useState("Profile"),
    [error, warn] = useState(""),
    [product, select] = useState(products[0]),
    [size, choose] = useState(0),
    [qty, count] = useState(1),
    [day, schedule] = useState(1),
    [pay, method] = useState("Cash on delivery");
  useEffect(() => {
    try {
      localStorage.setItem("np-v1", JSON.stringify(db));
    } catch {
      console.warn("Storage unavailable. Demo data lasts until reload.");
    }
  }, [db]);
  const user = db.users[db.session],
    bag = user ? user.bag : db.guest,
    variant = product.variants[size];
  const total = bag.reduce((sum, item) => sum + item.qty * item.price, 0),
    items = bag.reduce((sum, item) => sum + item.qty, 0);
  const date = future(day),
    delivery = (day === 1 ? "Tomorrow" : date) + " · 6–8 AM";
  const city = user?.city || db.location;
  const update = (changes) =>
    save({
      ...db,
      users: { ...db.users, [db.session]: { ...user, ...changes } },
    });
  const setBag = (bag) =>
    user ? update({ bag }) : save({ ...db, guest: bag });
  function open(name) {
    warn("");
    if (
      !user &&
      ["Profile", "Orders", "Wallet", "Refer & earn", "Checkout"].includes(name)
    ) {
      redirect(name);
      show("Log in");
    } else show(name);
  }
  function merge(a, b) {
    const map = new Map(a.map((i) => [i.key, i]));
    for (const i of b)
      map.set(i.key, { ...i, qty: i.qty + (map.get(i.key)?.qty || 0) });
    return [...map.values()];
  }
  function add() {
    setBag(
      merge(bag, [
        {
          key: product.id + "/" + variant.id,
          title: product.title,
          product: product.id,
          ...variant,
          qty,
        },
      ]),
    );
    count(1);
    open("Your bag");
  }
  function auth(e) {
    e.preventDefault();
    const { phone, name, code } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    const users = { ...db.users };
    let account = users[phone];
    if (panel === "Sign up") {
      if (account)
        return warn("This number already has an account. Log in instead.");
      if (!name.trim()) return warn("Enter your name.");
      const ref = code.trim().toUpperCase();
      const friend = Object.keys(users).find((k) => users[k].code === ref);
      if (ref && !friend && ref !== "PURE50")
        return warn("Unknown code. Try PURE50 or leave it blank.");
      if (friend) users[friend] = credit(users[friend], 50, "Referral bonus");
      account = {
        name: name.trim(),
        city,
        phone,
        address: "",
        code:
          "NP" +
          crypto
            .getRandomValues(new Uint32Array(1))[0]
            .toString(36)
            .toUpperCase(),
        bag: [],
        orders: [],
        balance: 0,
        history: [],
      };
      if (ref) account = credit(account, 50, "Welcome bonus");
    }
    if (!account) return warn("No demo account found. Sign up first.");
    users[phone] = { ...account, bag: merge(account.bag, db.guest) };
    save({ ...db, users, session: phone, guest: [] });
    warn("");
    show(target);
  }
  function credit(u, amount, label) {
    return {
      ...u,
      balance: u.balance + amount,
      history: [{ amount, label }, ...u.history],
    };
  }
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]),
    );
    if (Object.values(data).some((v) => !v))
      return warn("Please complete all fields.");
    if (panel === "Delivery location" && !user)
      save({ ...db, location: data.city });
    else if (panel === "Checkout") {
      if (!bag.length || (pay === "Wallet" && user.balance < total))
        return warn("Check your bag and payment method.");
      const order = { bag, total, date, pay, ...data };
      update({
        ...(pay === "Wallet" ? credit(user, -total, "Order payment") : user),
        ...data,
        bag: [],
        orders: [order, ...user.orders],
      });
      open("Order placed");
      return;
    } else update(data);
    open("");
  }
  const nav = [
    ["Shop", House],
    ["Orders", Package],
    ["Wallet", Wallet],
    ["Refer & earn", Gift],
  ];
  const action = (title, fn) => (
    <button className="primary" onClick={fn}>
      {title}
      <ArrowRight />
    </button>
  );
  const address = (
    <>
      <label>
        City
        <input required name="city" autoComplete="off" defaultValue={city} />
      </label>
      <label>
        Flat, street, area and PIN code
        <input
          name="address"
          autoComplete="off"
          required={panel === "Checkout"}
          defaultValue={user?.address}
          placeholder="Demo address"
        />
      </label>
    </>
  );
  return (
    <>
      <header>
        <div className="bar">
          <Brand />
          <nav>
            {nav.map(([name, Icon]) => (
              <button
                key={name}
                className={name === "Shop" ? "active" : ""}
                onClick={() => {
                  open(name === "Shop" ? "" : name);
                  if (name === "Shop")
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <button
            className="location"
            onClick={() => open("Delivery location")}
          >
            <MapPin />
            <span>{city}</span>
            <ChevronDown size={15} />
          </button>
          <button
            className="circle"
            aria-label="Profile"
            onClick={() => open("Profile")}
          >
            {user ? user.name[0].toUpperCase() : <UserRound />}
          </button>
          <button
            className="circle dark"
            aria-label="Shopping bag"
            onClick={() => open("Your bag")}
          >
            <ShoppingBag />
            {items > 0 && <b>{items}</b>}
          </button>
        </div>
      </header>
      <main>
        {products.length > 1 && (
          <div className="options">
            {products.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  select(p);
                  choose(0);
                  count(1);
                }}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}
        <article key={product.id}>
          <Showcase
            product={product}
            size={size}
            inspect={() => open("Product details")}
          />
          <section className="details">
            <div className="intro">
              <div className="eyebrow">
                <Leaf />
                {product.category}
              </div>
              <button className="more" onClick={() => open("Product details")}>
                <Info /> Details
              </button>
            </div>
            <div className="heading">
              <h1>{product.title}</h1>
              <strong key={variant.id} className="price">
                ₹{variant.price}
              </strong>
            </div>
            <p>{product.description}</p>
            <h3>Choose size</h3>
            <div className="options">
              {product.variants.map((v, i) => (
                <button
                  key={v.id}
                  aria-pressed={size === i}
                  onClick={() => choose(i)}
                >
                  <Milk size={i ? 29 : 23} strokeWidth={1.6} />
                  <span>{v.label}</span>
                  <em>{size === i && <Check size={13} strokeWidth={3} />}</em>
                </button>
              ))}
            </div>
            <button className="delivery" onClick={() => open("Delivery day")}>
              <Sunrise />
              <span>
                <small>Delivery</small> <strong>{delivery}</strong>
              </span>
              <span className="change">Change</span>
              <ChevronRight size={15} />
            </button>
            <div className="purchase">
              <Stepper value={qty} set={count} />
              <button className="primary" onClick={add}>
                <ShoppingBag /> Add to bag{" "}
                <span key={qty * variant.price} aria-live="polite">
                  ₹{qty * variant.price}
                </span>
              </button>
            </div>
          </section>
        </article>
      </main>
      {panel && (
        <Panel key={panel} title={panel} close={() => open("")}>
          {panel === "Product details" && (
            <>
              <div className="zoom">
                <img src={variant.photo || product.photo} alt={product.title} />
              </div>
              <h3>
                {product.title} · {variant.label}
              </h3>
              <p>{product.description}</p>
              <aside>
                {product.features.map((f, i) => {
                  const Icon = [Leaf, Truck, Milk][i] || Leaf;
                  return (
                    <div key={f}>
                      <Icon />
                      {f}
                    </div>
                  );
                })}
              </aside>

              {action("Back to shop", () => open(""))}
            </>
          )}
          {["Log in", "Sign up"].includes(panel) && (
            <form onSubmit={auth}>
              <p>Demo only. Use a made-up 10-digit number. No OTP is sent.</p>
              {panel === "Sign up" && (
                <label>
                  Name
                  <input name="name" required maxLength={40} />
                </label>
              )}
              <label>
                Mobile number (+91)
                <input
                  type="tel"
                  name="phone"
                  pattern="[0-9]{10}"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                />
              </label>
              {panel === "Sign up" && (
                <label>
                  Referral code (optional)
                  <input name="code" placeholder="Try PURE50 for ₹50" />
                </label>
              )}
              {action(panel)}
              <button
                type="button"
                className="link"
                onClick={() => open(panel === "Log in" ? "Sign up" : "Log in")}
              >
                {panel === "Log in"
                  ? "New here? Sign up"
                  : "Already registered? Log in"}
              </button>
            </form>
          )}
          {panel === "Delivery day" &&
            [1, 2, 3, 4, 5, 6, 7].map((i) => (
              <button
                key={i}
                className="line"
                onClick={() => {
                  schedule(i);
                  open("");
                }}
              >
                <CalendarDays />
                {future(i)} · 6–8 AM {day === i && <Check />}
              </button>
            ))}
          {panel === "Your bag" &&
            (items ? (
              <>
                {bag.map((item) => (
                  <div className="line" key={item.key}>
                    <img
                      src={products.find((p) => p.id === item.product)?.photo}
                      alt=""
                    />
                    <div>
                      {item.title}
                      <small>
                        {item.label} · ₹{item.price * item.qty}
                      </small>
                    </div>
                    <Stepper
                      min={0}
                      value={item.qty}
                      set={(qty) =>
                        setBag(
                          bag
                            .map((i) =>
                              i.key === item.key ? { ...i, qty } : i,
                            )
                            .filter((i) => i.qty),
                        )
                      }
                    />
                  </div>
                ))}
                <button className="line" onClick={() => open("Delivery day")}>
                  {delivery}
                  <ChevronRight />
                </button>
                {action("Checkout · ₹" + total, () => open("Checkout"))}
                <button className="link" onClick={() => open("")}>
                  Continue shopping
                </button>
              </>
            ) : (
              <>
                <p>Your bag is empty.</p>
                {action("Shop now", () => open(""))}
              </>
            ))}
          {["Profile", "Delivery location", "Checkout"].includes(panel) && (
            <form onSubmit={submit}>
              {panel === "Profile" && (
                <>
                  <p>+91 {user.phone}</p>
                  <label>
                    Name
                    <input required name="name" defaultValue={user.name} />
                  </label>
                </>
              )}
              {panel === "Checkout" && (
                <>
                  <p>{date} · 6–8 AM · Free delivery</p>
                  {bag.map((i) => (
                    <div key={i.key}>
                      {i.qty} × {i.title} ({i.label}) · ₹{i.price * i.qty}
                    </div>
                  ))}
                </>
              )}
              {panel === "Delivery location" && !user ? (
                <label>
                  City
                  <input required name="city" defaultValue={city} />
                </label>
              ) : (
                address
              )}
              {panel === "Checkout" && (
                <label>
                  Payment
                  <select value={pay} onChange={(e) => method(e.target.value)}>
                    <option>Cash on delivery</option>
                    <option value="Wallet">Wallet (₹{user.balance})</option>
                  </select>
                </label>
              )}
              {action(
                panel === "Checkout" ? "Place demo order · ₹" + total : "Save",
              )}
              {panel === "Profile" && (
                <button
                  className="link"
                  type="button"
                  onClick={() => {
                    save({ ...db, session: "" });
                    method("Cash on delivery");
                    open("");
                  }}
                >
                  <LogOut />
                  Log out
                </button>
              )}
            </form>
          )}
          {panel === "Order placed" && (
            <>
              <div className="balance">
                <Check /> {date} · 6–8 AM
              </div>
              <p>Demo order confirmed. No actual delivery or charge.</p>
              {action("View orders", () => open("Orders"))}
            </>
          )}
          {panel === "Orders" &&
            (user.orders.length ? (
              user.orders.map((o, i) => (
                <div className="order" key={i}>
                  <strong>{o.date} · 6–8 AM</strong>
                  <p>
                    {o.bag
                      .map(
                        (j) => j.qty + " × " + j.title + " (" + j.label + ")",
                      )
                      .join(", ")}
                  </p>
                  {o.address}, {o.city}
                  <small>
                    ₹{o.total} · {o.pay} · Demo
                  </small>
                </div>
              ))
            ) : (
              <p>No orders yet.</p>
            ))}
          {panel === "Wallet" && (
            <>
              <div className="balance">
                ₹{user.balance}
                <small>Demo balance</small>
              </div>
              {action("Add ₹100 demo credit", () =>
                update(credit(user, 100, "Demo top-up")),
              )}
              {user.history.map((h, i) => (
                <div key={i} className="line">
                  {h.label}
                  <strong>
                    {h.amount > 0 ? "+" : "−"}₹{Math.abs(h.amount)}
                  </strong>
                </div>
              ))}
            </>
          )}
          {panel === "Refer & earn" && (
            <>
              <p>
                Give ₹50, get ₹50 in demo wallet credit when a friend signs up
                with your code in this browser.
              </p>
              <div className="balance">{user.code}</div>
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(user.code);
                    warn("Copied!");
                  } catch {
                    warn("Select the code above to copy it.");
                  }
                }}
              >
                <Copy /> Copy code
              </button>
            </>
          )}
          {error && <p role="status">{error}</p>}
        </Panel>
      )}
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
