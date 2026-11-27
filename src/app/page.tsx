"use client";
import { useEffect, useMemo, useState } from "react";
type Item = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isVeg: boolean;
};
type Cat = { id: string; name: string; items: Item[] };
type Order = {
  id: string;
  orderNumber: string;
  customer: string;
  phone: string;
  total: number;
  status: string;
  orderType: string;
  createdAt: string;
  items: { quantity: number; price: number; menuItem: Item }[];
};
type Reservation = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  status: string;
};
type Tab = "Overview" | "Menu & Orders" | "Kitchen" | "Reservations" | "Tables";
const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const pill = (s: string) =>
  s === "COMPLETED" || s === "READY" || s === "CONFIRMED"
    ? "bg-emerald-100 text-emerald-700"
    : s === "CANCELLED"
      ? "bg-rose-100 text-rose-700"
      : "bg-amber-100 text-amber-700";
export default function Home() {
  const [tab, setTab] = useState<Tab>("Overview"),
    [cats, setCats] = useState<Cat[]>([]),
    [orders, setOrders] = useState<Order[]>([]),
    [reservations, setReservations] = useState<Reservation[]>([]),
    [tables, setTables] = useState<any[]>([]),
    [stats, setStats] = useState({
      orders: 0,
      reservations: 0,
      menuItems: 0,
      tables: 0,
      revenue: 0,
    }),
    [cart, setCart] = useState<Record<string, number>>({}),
    [customer, setCustomer] = useState(""),
    [phone, setPhone] = useState(""),
    [orderType, setOrderType] = useState("Dine in"),
    [msg, setMsg] = useState(""),
    [form, setForm] = useState({
      customer: "",
      email: "",
      phone: "",
      date: "",
      time: "19:00",
      guests: "2",
    }),
    [loading, setLoading] = useState(true);
  async function load() {
    try {
      const [m, o, r, t, d] = await Promise.all(
        ["menu", "orders", "reservations", "tables", "dashboard"].map((x) =>
          fetch(`/api/${x}`).then((y) => y.json()),
        ),
      );
      if (Array.isArray(m)) setCats(m);
      if (Array.isArray(o)) setOrders(o);
      if (Array.isArray(r)) setReservations(r);
      if (Array.isArray(t)) setTables(t);
      if (d && !d.error) setStats(d);
    } catch {
      setMsg("Database connection issue. Check setup instructions.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  const items = useMemo(() => cats.flatMap((c) => c.items), [cats]),
    rows = items.filter((i) => cart[i.id]),
    count = Object.values(cart).reduce((a, b) => a + b, 0),
    total = rows.reduce((s, i) => s + i.price * cart[i.id], 0),
    today = new Date().toISOString().slice(0, 10);
  async function place() {
    if (!customer.trim() || !phone.trim() || !count) {
      setMsg("Enter customer name, phone and add menu items.");
      return;
    }
    const r = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer,
        phone,
        orderType,
        items: rows.map((i) => ({ menuItemId: i.id, quantity: cart[i.id] })),
      }),
    });
    const d = await r.json();
    if (!r.ok) {
      setMsg(d.error || "Order failed");
      return;
    }
    setCart({});
    setCustomer("");
    setPhone("");
    setMsg(`Order ${d.orderNumber} placed successfully!`);
    await load();
  }
  async function patch(url: string, status: string) {
    await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }
  async function reserve(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await r.json();
    setMsg(
      r.ok ? "Reservation request submitted!" : d.error || "Reservation failed",
    );
    if (r.ok) {
      setForm({
        customer: "",
        email: "",
        phone: "",
        date: "",
        time: "19:00",
        guests: "2",
      });
      await load();
    }
  }
  const nav: [Tab, string][] = [
    ["Overview", "▦"],
    ["Menu & Orders", "☷"],
    ["Kitchen", "♨"],
    ["Reservations", "▣"],
    ["Tables", "▤"],
  ];
  return (
    <main className="min-h-screen md:flex">
      <aside className="md:fixed md:inset-y-0 md:w-64 bg-ink text-white p-5 flex md:flex-col gap-5 md:gap-8">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-brand grid place-items-center text-2xl font-black">
            D
          </div>
          <div>
            <div className="font-black text-xl">DineDesk</div>
            <div className="text-xs text-slate-300">Restaurant operations</div>
          </div>
        </div>
        <div className="hidden md:block text-[10px] tracking-[.25em] text-slate-400 font-bold">
          WORKSPACE
        </div>
        <nav className="flex md:flex-col gap-2 overflow-x-auto">
          {nav.map(([n, ic]) => (
            <button
              key={n}
              onClick={() => setTab(n)}
              className={`text-left rounded-xl px-4 py-3 text-sm whitespace-nowrap ${tab === n ? "bg-brand text-white" : "text-slate-300 hover:bg-white/10"}`}
            >
              <span className="inline-block w-7">{ic}</span>
              {n}
            </button>
          ))}
        </nav>
        <div className="hidden md:block mt-auto rounded-2xl bg-white/10 p-4">
          <b className="text-sm">Today&apos;s service</b>
          <p className="text-xs text-slate-300 mt-1">
            Orders, kitchen flow and guest bookings in one place.
          </p>
          <div className="mt-3 text-xs text-orange-200">● System online</div>
        </div>
      </aside>
      <section className="flex-1 md:ml-64 p-5 md:p-9 max-w-[1600px]">
        <header className="flex flex-wrap justify-between items-center gap-3 mb-8">
          <div>
            <p className="uppercase text-[10px] tracking-[.25em] font-bold text-brand">
              Restaurant management platform
            </p>
            <h1 className="text-3xl md:text-4xl font-black mt-2">{tab}</h1>
            <p className="text-slate-500 text-sm mt-1">
              Welcome to your restaurant workspace.
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <span className="rounded-full bg-white border px-4 py-2 text-xs">
              ● Live workspace
            </span>
            <button
              onClick={load}
              className="rounded-xl bg-white border px-4 py-2 text-sm font-semibold"
            >
              ↻ Refresh
            </button>
          </div>
        </header>
        {msg && (
          <div className="mb-5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900 flex justify-between">
            <span>{msg}</span>
            <button onClick={() => setMsg("")}>✕</button>
          </div>
        )}
        {loading ? (
          <div className="rounded-3xl bg-white p-10">Loading DineDesk...</div>
        ) : (
          <>
            {tab === "Overview" && (
              <div className="space-y-6">
                <div className="rounded-3xl bg-gradient-to-r from-ink to-[#284b78] p-7 md:p-10 text-white shadow-soft">
                  <div className="text-xs tracking-[.25em] uppercase text-orange-200">
                    DineDesk • Service overview
                  </div>
                  <h2 className="text-3xl md:text-4xl font-black mt-3">
                    Good food. Smooth service. ✨
                  </h2>
                  <p className="text-slate-200 mt-2 max-w-xl">
                    Manage digital menus, customer orders, reservations and
                    kitchen operations in one place.
                  </p>
                  <button
                    onClick={() => setTab("Menu & Orders")}
                    className="mt-6 bg-brand rounded-xl px-5 py-3 font-bold text-sm"
                  >
                    Explore menu →
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {[
                    { l: "Total Orders", v: stats.orders, i: "🧾" },
                    { l: "Reservations", v: stats.reservations, i: "🪑" },
                    { l: "Menu Items", v: stats.menuItems, i: "🍽️" },
                    { l: "Paid Revenue", v: money(stats.revenue), i: "₹" },
                  ].map((x) => (
                    <div
                      key={x.l}
                      className="bg-white border border-orange-100 rounded-2xl p-5"
                    >
                      <div className="flex justify-between text-sm text-slate-500">
                        {x.l}
                        <span className="text-xl">{x.i}</span>
                      </div>
                      <div className="text-3xl font-black mt-4">{x.v}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        Live database summary
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid lg:grid-cols-2 gap-5">
                  <div className="bg-white rounded-2xl border p-5">
                    <b className="text-lg">Recent orders</b>
                    {orders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        className="py-3 border-b last:border-0 flex justify-between text-sm"
                      >
                        <div>
                          <b>{o.orderNumber}</b>
                          <div className="text-slate-500">{o.customer}</div>
                        </div>
                        <div className="text-right">
                          <b>{money(o.total)}</b>
                          <div className="text-xs text-slate-400">
                            {o.status}
                          </div>
                        </div>
                      </div>
                    ))}
                    {!orders.length && (
                      <p className="text-sm text-slate-400 py-8">
                        No orders yet. Place a test order from Menu & Orders.
                      </p>
                    )}
                  </div>
                  <div className="bg-white rounded-2xl border p-5">
                    <b className="text-lg">Quick actions</b>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      {[
                        ["🍽️", "Browse menu", "Menu & Orders"],
                        ["♨️", "Kitchen display", "Kitchen"],
                        ["🪑", "Book a table", "Reservations"],
                        ["▤", "View tables", "Tables"],
                      ].map((a) => (
                        <button
                          key={a[1]}
                          onClick={() => setTab(a[2] as Tab)}
                          className="rounded-xl border p-4 text-left hover:bg-orange-50"
                        >
                          <div className="text-2xl">{a[0]}</div>
                          <div className="font-semibold text-sm mt-2">
                            {a[1]}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {tab === "Menu & Orders" && (
              <div className="grid xl:grid-cols-[1.5fr_.8fr] gap-5 items-start">
                <div className="space-y-6">
                  {cats.map((c) => (
                    <section key={c.id}>
                      <div className="mb-3">
                        <p className="text-xs text-brand font-bold uppercase tracking-widest">
                          Fresh from our kitchen
                        </p>
                        <h2 className="text-2xl font-black mt-1">{c.name}</h2>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {c.items.map((i) => (
                          <div
                            key={i.id}
                            className="bg-white border border-orange-100 rounded-2xl p-4 flex gap-3"
                          >
                            <div className="h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-orange-50">
                              <img
                                src={i.image}
                                alt={i.name}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex justify-between gap-2">
                                <b>{i.name}</b>
                                <span className="text-brand font-bold">
                                  {money(i.price)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-1">
                                {i.description}
                              </p>
                              <div className="flex justify-between items-center mt-3">
                                <span
                                  className={`text-[10px] font-bold ${i.isVeg ? "text-emerald-600" : "text-rose-600"}`}
                                >
                                  ● {i.isVeg ? "VEG" : "NON-VEG"}
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() =>
                                      setCart((p) => ({
                                        ...p,
                                        [i.id]: Math.max(0, (p[i.id] || 0) - 1),
                                      }))
                                    }
                                    className="h-7 w-7 rounded-lg border"
                                  >
                                    −
                                  </button>
                                  <b className="text-sm">{cart[i.id] || 0}</b>
                                  <button
                                    onClick={() =>
                                      setCart((p) => ({
                                        ...p,
                                        [i.id]: (p[i.id] || 0) + 1,
                                      }))
                                    }
                                    className="h-7 w-7 rounded-lg bg-brand text-white"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
                <div className="bg-white rounded-2xl border p-5 shadow-soft xl:sticky xl:top-6">
                  <div className="flex justify-between">
                    <h2 className="font-black text-xl">Your order</h2>
                    <span className="rounded-full bg-orange-100 text-brand px-3 py-1 text-xs font-bold">
                      {count} items
                    </span>
                  </div>
                  {rows.length ? (
                    rows.map((i) => (
                      <div
                        key={i.id}
                        className="mt-3 flex justify-between text-sm"
                      >
                        <span>
                          {i.name} × {cart[i.id]}
                        </span>
                        <b>{money(i.price * cart[i.id])}</b>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-slate-400 py-8 text-center">
                      Your cart is empty.
                    </div>
                  )}
                  <div className="border-t mt-4 pt-4 flex justify-between font-black">
                    <span>Total</span>
                    <span>{money(total)}</span>
                  </div>
                  <div className="space-y-3 mt-4">
                    <input
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      placeholder="Customer name"
                      className="w-full border rounded-xl p-3 text-sm"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone number"
                      className="w-full border rounded-xl p-3 text-sm"
                    />
                    <select
                      value={orderType}
                      onChange={(e) => setOrderType(e.target.value)}
                      className="w-full border rounded-xl p-3 text-sm"
                    >
                      <option>Dine in</option>
                      <option>Takeaway</option>
                      <option>Delivery</option>
                    </select>
                    <button
                      onClick={place}
                      disabled={!count}
                      className="w-full rounded-xl bg-brand text-white p-3 font-bold disabled:opacity-40"
                    >
                      Place order · {money(total)}
                    </button>
                  </div>
                </div>
              </div>
            )}
            {tab === "Kitchen" && (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {orders
                  .filter((o) => !["COMPLETED", "CANCELLED"].includes(o.status))
                  .map((o) => (
                    <div key={o.id} className="bg-white border rounded-2xl p-5">
                      <div className="flex justify-between">
                        <div>
                          <b>{o.orderNumber}</b>
                          <div className="text-xs text-slate-500">
                            {o.customer} · {o.orderType}
                          </div>
                        </div>
                        <span
                          className={`h-fit rounded-full px-3 py-1 text-[10px] font-bold ${pill(o.status)}`}
                        >
                          {o.status}
                        </span>
                      </div>
                      <div className="py-4 space-y-2">
                        {o.items.map((i, n) => (
                          <div key={n} className="text-sm flex justify-between">
                            <span>
                              {i.quantity} × {i.menuItem.name}
                            </span>
                            <b>{money(i.price * i.quantity)}</b>
                          </div>
                        ))}
                      </div>
                      <div className="border-t pt-3 flex justify-between items-center">
                        <b>{money(o.total)}</b>
                        <select
                          value={o.status}
                          onChange={(e) =>
                            patch(`/api/orders/${o.id}`, e.target.value)
                          }
                          className="border rounded-lg p-2 text-xs"
                        >
                          {[
                            "PENDING",
                            "CONFIRMED",
                            "PREPARING",
                            "READY",
                            "COMPLETED",
                            "CANCELLED",
                          ].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                {!orders.some(
                  (o) => !["COMPLETED", "CANCELLED"].includes(o.status),
                ) && (
                  <div className="col-span-full bg-white rounded-2xl p-12 text-center text-slate-400">
                    No active kitchen orders yet.
                  </div>
                )}
              </div>
            )}
            {tab === "Reservations" && (
              <div className="grid xl:grid-cols-[.8fr_1.2fr] gap-5 items-start">
                <form
                  onSubmit={reserve}
                  className="bg-white rounded-2xl border p-5 space-y-3"
                >
                  <h2 className="font-black text-xl">Reserve a table</h2>
                  <p className="text-xs text-slate-500">
                    Submit a guest booking request.
                  </p>
                  <input
                    required
                    placeholder="Full name"
                    value={form.customer}
                    onChange={(e) =>
                      setForm({ ...form, customer: e.target.value })
                    }
                    className="w-full border rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email address"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full border rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone number"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="w-full border rounded-xl p-3 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      type="date"
                      min={today}
                      value={form.date}
                      onChange={(e) =>
                        setForm({ ...form, date: e.target.value })
                      }
                      className="min-w-0 w-full border rounded-xl p-3 text-sm"
                    />
                    <input
                      required
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm({ ...form, time: e.target.value })
                      }
                      className="min-w-0 w-full border rounded-xl p-3 text-sm"
                    />
                  </div>
                  <select
                    value={form.guests}
                    onChange={(e) =>
                      setForm({ ...form, guests: e.target.value })
                    }
                    className="w-full border rounded-xl p-3 text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} guests
                      </option>
                    ))}
                  </select>
                  <button className="w-full bg-brand text-white rounded-xl p-3 font-bold">
                    Request reservation
                  </button>
                </form>
                <div className="bg-white rounded-2xl border p-5">
                  <h2 className="font-black text-xl mb-4">
                    Reservation requests
                  </h2>
                  {reservations.map((r) => (
                    <div
                      key={r.id}
                      className="border-b last:border-0 py-4 flex flex-wrap justify-between gap-3"
                    >
                      <div>
                        <b>{r.customer}</b>
                        <div className="text-xs text-slate-500">
                          {new Date(r.date).toLocaleDateString()} · {r.time} ·{" "}
                          {r.guests} guests
                        </div>
                        <div className="text-xs text-slate-400">
                          {r.phone} · {r.email}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold ${pill(r.status)}`}
                        >
                          {r.status}
                        </span>
                        <select
                          value={r.status}
                          onChange={(e) =>
                            patch(`/api/reservations/${r.id}`, e.target.value)
                          }
                          className="border rounded-lg p-2 text-xs"
                        >
                          {[
                            "PENDING",
                            "CONFIRMED",
                            "SEATED",
                            "COMPLETED",
                            "CANCELLED",
                          ].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                  {!reservations.length && (
                    <p className="text-sm text-slate-400 py-10 text-center">
                      No reservations yet.
                    </p>
                  )}
                </div>
              </div>
            )}
            {tab === "Tables" && (
              <>
                <p className="text-sm text-slate-500 mb-4">
                  Restaurant floor overview · {tables.length} tables
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  {tables.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white border rounded-2xl p-6 text-center"
                    >
                      <div className="mx-auto h-16 w-16 rounded-2xl bg-orange-50 grid place-items-center text-2xl">
                        🪑
                      </div>
                      <b className="block text-lg mt-3">
                        Table {t.tableNumber}
                      </b>
                      <div className="text-xs text-slate-500 mt-1">
                        Capacity: {t.capacity} guests
                      </div>
                      <div className="mt-3 text-xs text-emerald-700 font-bold">
                        ● Table listed
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        <footer className="text-center text-xs text-slate-400 mt-10 pb-5">
          DineDesk © 2026 · Restaurant Ordering & Table Management Platform
        </footer>
      </section>
    </main>
  );
}
