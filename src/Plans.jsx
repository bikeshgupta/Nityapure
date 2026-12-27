import React, { useState } from "react";
import { products, item } from "./catalog";
import { format, weekday, shift } from "./schedule";
import { Trash2 } from "lucide-react";
export function PlanForm({
  draft,
  tomorrow,
  user,
  update,
  open,
  select,
  Step,
}) {
  const [plan, set] = useState(draft),
    [error, warn] = useState("");
  const change = (props) => set({ ...plan, ...props });
  const product = item(plan.id);
  const min = plan.key && draft.start < tomorrow ? draft.start : tomorrow;
  function submit(e) {
    e.preventDefault();
    const address = new FormData(e.target).get("address").trim();
    if (!address) return warn("Add a delivery address.");
    if (plan.frequency === "Weekly" && !plan.days.length)
      return warn("Choose delivery days.");
    const first = Array.from({ length: 8 }, (_, i) =>
      shift(plan.start < tomorrow ? tomorrow : plan.start, i),
    ).find(
      (d) =>
        plan.frequency === "Daily" ||
        (plan.frequency === "Weekly"
          ? plan.days.includes(weekday(d))
          : ((Date.parse(d) - Date.parse(plan.start)) / 86400000) % 2 === 0),
    );
    if (!first || (plan.end && first > plan.end))
      return warn("Choose a range with at least one future delivery.");
    const saved = {
      ...plan,
      price: product.price,
      key:
        plan.key || crypto.getRandomValues(new Uint32Array(1))[0].toString(36),
    };
    update({
      address,
      plans: plan.key
        ? user.plans.map((p) => (p.key === saved.key ? saved : p))
        : [...user.plans, saved],
    });
    select(first);
    open("Delivery calendar");
  }
  return (
    <form onSubmit={submit}>
      <label>
        Product
        <select
          value={plan.id}
          onChange={(e) => change({ id: e.target.value })}
        >
          {products
            .filter((p) => !p.soon)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} · {p.size}
              </option>
            ))}
        </select>
      </label>
      <div className="line">
        <strong>Quantity</strong>
        <Step min={1} value={plan.qty} set={(qty) => change({ qty })} />
      </div>
      <label>
        Frequency
        <select
          value={plan.frequency}
          onChange={(e) => change({ frequency: e.target.value })}
        >
          <option>Daily</option>
          <option>Alternate days</option>
          <option>Weekly</option>
        </select>
      </label>
      {plan.frequency === "Weekly" && (
        <div className="actions">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day, i) => (
            <button
              type="button"
              key={day}
              aria-pressed={plan.days.includes(i)}
              onClick={() =>
                change({
                  days: plan.days.includes(i)
                    ? plan.days.filter((d) => d !== i)
                    : [...plan.days, i],
                })
              }
            >
              {day}
            </button>
          ))}
        </div>
      )}
      <div className="dates">
        <label>
          Start date
          <input
            type="date"
            required
            min={min}
            value={plan.start}
            onChange={(e) => change({ start: e.target.value })}
          />
        </label>
        <label>
          End (optional)
          <input
            type="date"
            min={plan.start > tomorrow ? plan.start : tomorrow}
            value={plan.end}
            onChange={(e) => change({ end: e.target.value })}
          />
        </label>
      </div>
      <label>
        Delivery address
        <input
          name="address"
          required
          defaultValue={user.address}
          placeholder="Sample address"
        />
      </label>
      <small>
        ₹{plan.qty * product.price} from your wallet per delivery · 6–8 AM.
        Address applies to all subscriptions.{" "}
        {plan.paused ? "Resume this plan to restart deliveries." : ""}
      </small>
      {error && <p role="alert">{error}</p>}
      <button className="primary">
        {plan.key ? "Save changes" : "Confirm subscription"}
      </button>
    </form>
  );
}
export function Vacation({ user, tomorrow, update, viewDay }) {
  const [start, set] = useState(tomorrow),
    [error, warn] = useState("");
  return (
    <>
      <p>
        Skip all subscriptions for the selected dates, including the last day.
        One-time orders stay scheduled.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const end = new FormData(e.target).get("end");
          if (user.breaks.some((b) => start <= b.end && end >= b.start))
            return warn("These dates overlap an existing vacation.");
          update({ breaks: [...user.breaks, { start, end }] });
          viewDay();
        }}
      >
        <div className="dates">
          <label>
            From
            <input
              type="date"
              required
              min={tomorrow}
              value={start}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <label>
            Through
            <input name="end" type="date" required min={start} />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="primary">Add vacation</button>
      </form>
      {user.breaks
        .filter((b) => b.end >= tomorrow)
        .map((b) => (
          <div key={b.start} className="line">
            <div>
              {format(b.start)} – {format(b.end)}
            </div>
            <button
              className="icon"
              aria-label="Remove vacation"
              onClick={() =>
                update({ breaks: user.breaks.filter((x) => x !== b) })
              }
            >
              <Trash2 />
            </button>
          </div>
        ))}
    </>
  );
}
