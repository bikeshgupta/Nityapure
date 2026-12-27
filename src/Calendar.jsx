import React from "react";
import {
  CalendarDays,
  ChevronRight,
  ChevronLeft,
  Check,
  Palmtree,
  Wallet,
  ArrowUpRight,
} from "lucide-react";
import { shift, format, weekday } from "./schedule";
import { item } from "./catalog";
const labels = {
  delivered: "Delivered",
  covered: "Covered",
  short: "Low balance",
  away: "Vacation",
  empty: "No delivery",
  missed: "Missed",
};
export const Lines = ({ lines }) =>
  lines.map((l, i) => (
    <div key={i} className="line">
      <img className="mini" src={item(l.id).image} alt="" />
      <div>
        {item(l.id).title}
        <small>
          {item(l.id).size} × {l.qty}
        </small>
      </div>
      <strong>₹{l.price * l.qty}</strong>
    </div>
  ));
export function Legend() {
  return (
    <div className="legend">
      {["delivered", "covered", "short", "away"].map((s) => (
        <span key={s}>
          <i className={s} />
          {labels[s]}
        </span>
      ))}
    </div>
  );
}
export function datesFor(month) {
  const start = month.slice(0, 8) + "01";
  let dates = [];
  for (let d = start; d.slice(0, 7) === month.slice(0, 7); d = shift(d, 1))
    dates.push(d);
  return dates;
}
export function Calendar({ full = false, now, date, select, report, open }) {
  const dates = full
    ? datesFor(date)
    : Array.from({ length: 7 }, (_, i) => shift(now, i - 2));
  const { calendar, short, last, count } = report;
  const current = calendar[date] || { state: "empty", lines: [] };
  const day = (d) => {
    select(d);
    if (!full) open("Delivery calendar");
  };
  return (
    <>
      <div className="row">
        {full ? (
          <>
            <button
              aria-label="Previous month"
              className="icon"
              onClick={() => select(shift(dates[0], -1))}
            >
              <ChevronLeft />
            </button>
            <h3>{format(date, { month: "long", year: "numeric" })}</h3>
            <button
              className="icon"
              aria-label="Next month"
              onClick={() => select(shift(dates.at(-1), 1))}
            >
              <ChevronRight />
            </button>
          </>
        ) : (
          <>
            <h3>Delivery calendar</h3>
            <button className="link" onClick={() => day(shift(now, 1))}>
              <CalendarDays />
              {format(shift(now, 1), { month: "short", year: "numeric" })}
              <ChevronRight />
            </button>
          </>
        )}
      </div>
      <div className={"days " + (full ? "month" : "week")}>
        {full &&
          ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => (
            <small key={w}>{w}</small>
          ))}
        {dates.map((d, i) => {
          const state = calendar[d]?.state || "empty";
          return (
            <button
              key={d}
              style={
                full && !i ? { gridColumnStart: weekday(d) + 1 } : undefined
              }
              className={state + (d === date ? " selected" : "")}
              aria-label={d + " " + labels[state]}
              onClick={() => day(d)}
            >
              {!full && (
                <span>
                  {d === now ? "Today" : format(d, { weekday: "short" })}
                </span>
              )}
              <b>{Number(d.slice(-2))}</b>
              {!full &&
                (state === "delivered" ? (
                  <Check />
                ) : state === "away" ? (
                  <Palmtree />
                ) : (
                  <i />
                ))}
            </button>
          );
        })}
      </div>
      <Legend />
      {full && (
        <div className="block">
          <div className="row">
            <h3>
              {format(date, {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </h3>
            <span className={"badge " + current.state}>
              {labels[current.state]}
            </span>
          </div>
          <Lines lines={current.lines} />
          {current.off && (
            <p>Subscriptions are paused. Paid one-time orders still arrive.</p>
          )}
          {current.state === "short" && (
            <p>Top up to cover recurring items. Paid orders are unaffected.</p>
          )}
          {!!current.cost && (
            <small>Scheduled wallet debit · ₹{current.cost}</small>
          )}
        </div>
      )}
      <button
        className="coverage"
        onClick={() =>
          full || (!last && !short) ? open("Wallet") : day(short || last)
        }
      >
        <Wallet />
        <span>
          {short
            ? last
              ? "Covered through " +
                format(last) +
                " · " +
                count +
                (count === 1 ? " delivery" : " deliveries")
              : "Top up for " + format(short)
            : last
              ? "Funded through " + format(last)
              : "View wallet"}
        </span>
        <ArrowUpRight />
      </button>
      {full && (
        <>
          <p>
            {short
              ? "Top up by " + format(short) + " for uninterrupted deliveries. "
              : ""}
            Blue includes prepaid orders. Red starts at the first unfunded
            subscription day.
          </p>
          <div className="actions">
            <button onClick={() => open("Subscriptions")}>Subscriptions</button>
            <button onClick={() => open("Vacation")}>Vacation</button>
          </div>
        </>
      )}
    </>
  );
}
