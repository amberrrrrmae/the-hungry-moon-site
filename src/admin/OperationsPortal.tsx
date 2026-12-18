import { useEffect, useMemo, useState } from "react";
import { go, STATUS_FLOW, statusLabel, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { MoonLogo } from "../components/MoonLogo";
import { Modal, PageHead, readImgFile, Toggle, TopBar } from "../components/ui";
import {
  CATEGORIES, DAILY, hashStr, HOURS, hourly, peso, PERMS, ROLE_PERMS, SEED_CUSTOMERS, SEED_SUPPLIERS, STATIONS, TODAY, topProductsFor, ymd,
  type Category, type Fulfillment, type Ingredient, type MenuItem, type Order, type Perm, type Reservation, type StaffMember, type Station,
} from "../data";
import { AlertBanner, AlertSender, ChatBox, KitchenBoard, ServiceFloorplan, type KitchenTab, type ServiceTab, type Workspace } from "./KitchenService";

type AdminTab = "dashboard" | "orders" | "menu" | "tables" | "inventory" | "customers" | "reservations" | "analytics" | "comms" | "staff" | "settings";

const ADMIN_NAV: [AdminTab, string, string][] = [
  ["dashboard", "Dashboard", "grid"],
  ["orders", "Orders", "receipt"],
  ["menu", "Menu", "book"],
  ["tables", "Tables & QR", "table"],
  ["inventory", "Inventory & POs", "box"],
  ["customers", "Customers & Promos", "users"],
  ["reservations", "Reservations", "cal"],
  ["analytics", "Reports & Finance", "chart"],
  ["comms", "Alerts & Chat", "chat"],
  ["staff", "Staff & Shifts", "lock"],
  ["settings", "Settings", "gear"],
];
const KITCHEN_NAV: [KitchenTab, string, string][] = [
  ["board", "Ticket Board", "chef"],
  ["avail", "86'd & Stock", "alert"],
  ["prep", "Supplies & Recipes", "book"],
  ["perf", "History & Stats", "chart"],
  ["comms", "Alerts & Comms", "chat"],
];
const SERVICE_NAV: [ServiceTab, string, string][] = [
  ["floor", "Floorplan & POS", "table"],
  ["requests", "Service Requests", "bell"],
  ["runner", "Runner & Expo", "bolt"],
  ["host", "Host & Waitlist", "cal"],
  ["comms", "Alerts & Comms", "chat"],
  ["staff", "My Shift", "user"],
];

function csvDownload(name: string, rows: (string | number)[][]) {
  const txt = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv" })); a.download = name; a.click();
}

export function OperationsPortal({ route }: { route: string }) {
  const { staff, staffUser, setStaffUser, recordStaffLogout, addAudit, lowStock, orders, products, serviceRequests, waitlist, directMessages, systemAlerts, tables, toast } = useApp();
  const me = staff.find((s) => s.id === staffUser);
  const ws: Workspace = route.startsWith("/ops/kitchen") ? "kitchen" : route.startsWith("/ops/service") ? "service" : "admin";
  const loginPath = ws === "kitchen" ? "/kitchen" : ws === "service" ? "/service" : "/admin";
  useEffect(() => { if (!me) go(loginPath); }, [me, loginPath]);

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [kTab, setKTab] = useState<KitchenTab>("board");
  const [sTab, setSTab] = useState<ServiceTab>("floor");
  const [topQ, setTopQ] = useState("");
  if (!me) return null;

  const pickAdmin = (k: AdminTab) => { setTab(k); addAudit(me.name, "Accessed", `Admin · ${k}`); };
  const pickKitchen = (k: KitchenTab) => { setKTab(k); addAudit(me.name, "Accessed", `Kitchen · ${k}`); };
  const pickService = (k: ServiceTab) => { setSTab(k); addAudit(me.name, "Accessed", `Service · ${k}`); };

  const liveOrders = orders.filter((o) => ["received", "accepted", "preparing", "ready"].includes(o.status)).length;
  const kActive = orders.filter((o) => ["received", "accepted", "preparing", "on_hold"].includes(o.status)).length;
  const outCount = products.filter((p) => !p.available && !p.archived).length;
  const openReqs = serviceRequests.filter((r) => r.status !== "Resolved").length;
  const readyCount = orders.filter((o) => o.status === "ready").length;
  const waitingCount = waitlist.filter((w) => w.status === "Waiting").length;
  const occCount = tables.filter((t) => t.state !== "Available" && t.state !== "Cleaning").length;

  const portalLabel = ws === "kitchen" ? "Kitchen Display" : ws === "service" ? "Service Floor" : "Admin Portal";
  const navBtn = (active: boolean, icon: string, label: string, badge?: number, red?: boolean, onClick?: () => void) => (
    <button key={label} className={"navlink" + (active ? " on" : "")} style={{ padding: "6px 10px", fontSize: 12.5, gap: 9, whiteSpace: "nowrap" }} onClick={onClick}>
      <Icon n={icon} s={15} /> <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
      {badge && badge > 0 ? <span className={"tag" + (red ? " red" : "")} style={{ fontSize: 9.5, padding: "2px 6px" }}>{badge}</span> : null}
    </button>
  );
  const adminAlerts = systemAlerts.filter((a) => a.targets.includes("Admin") && !a.dismissedBy.includes("Admin")).length;

  return (
    <div style={{ minHeight: "100svh" }}>
      <aside className="only-lg" style={{ position: "fixed", inset: "0 auto 0 0", width: 240, height: "100vh", background: "var(--s1)", borderRight: "1px solid var(--line)", padding: "16px 12px", display: "flex", flexDirection: "column", gap: 10, zIndex: 30, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px" }}>
          <MoonLogo s={32} word />
        </div>
        <div className="tag" style={{ justifySelf: "start", marginLeft: 4 }}>{portalLabel}</div>

        <nav style={{ display: "grid", gap: 1, paddingLeft: 8, marginTop: 2 }}>
          {ws === "admin" && ADMIN_NAV.map(([k, l, i]) => navBtn(tab === k, i, l, k === "inventory" ? lowStock.length : k === "orders" ? liveOrders : k === "comms" ? adminAlerts : 0, k === "inventory" || k === "comms", () => pickAdmin(k)))}
          {ws === "kitchen" && KITCHEN_NAV.map(([k, l, i]) => navBtn(kTab === k, i, l, k === "board" ? kActive : k === "avail" ? outCount : k === "comms" ? directMessages.filter((d) => d.channel.startsWith("kitchen")).length : 0, k === "avail", () => pickKitchen(k)))}
          {ws === "service" && SERVICE_NAV.map(([k, l, i]) => navBtn(sTab === k, i, l, k === "floor" ? occCount : k === "requests" ? openReqs : k === "runner" ? readyCount : k === "host" ? waitingCount : 0, k === "requests", () => pickService(k)))}
        </nav>

        <div style={{ marginTop: "auto", display: "grid", gap: 6 }}>
          <button className="btn btn-o btn-sm" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => go("/")}><Icon n="arrowL" s={13} /> Customer Site</button>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 4px", borderTop: "1px solid var(--line)" }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{me.name}</div>
              <div className="muted" style={{ fontSize: 10.5 }}>{me.role}</div>
            </div>
            <button className="btn-t" aria-label="Sign out" onClick={() => { recordStaffLogout(me.id, portalLabel); setStaffUser(null); toast("Signed out"); go(loginPath); }}><Icon n="logout" s={15} /></button>
          </div>
        </div>
      </aside>

      <header className="hide-lg" style={{ position: "sticky", top: 0, zIndex: 30, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "rgba(19,19,32,.95)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--line)" }}>
        <MoonLogo s={28} word />
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span className="tag">{portalLabel}</span>
          <button className="btn-t" onClick={() => { recordStaffLogout(me.id, portalLabel); setStaffUser(null); go(loginPath); }} aria-label="Sign out"><Icon n="logout" s={16} /></button>
        </div>
      </header>

      <main className="ops-main" style={{ position: "relative", zIndex: 1, minWidth: 0, overflowX: "hidden" }}>
        <div className="only-lg">
          <TopBar
            placeholder={ws === "admin" ? "Search orders, guests, menu, staff…" : ws === "kitchen" ? "Search tickets, dishes, supplies…" : "Search tables, guests, waitlist…"}
            search={topQ}
            onSearch={setTopQ}
            onSubmit={() => { if (ws === "admin" && topQ.trim()) pickAdmin("orders"); }}
            bellCount={systemAlerts.filter((a) => !a.dismissedBy.includes(ws === "kitchen" ? "Kitchen" : ws === "service" ? "Service" : "Admin")).length}
            bellItems={systemAlerts.map((a) => ({
              id: a.id, title: `${a.severity}: ${a.title}`, body: a.message, at: a.at,
              onClick: () => ws === "admin" ? pickAdmin("comms") : ws === "kitchen" ? pickKitchen("comms") : pickService("comms"),
            }))}
            onBellOpen={() => ws === "admin" ? pickAdmin("comms") : ws === "kitchen" ? pickKitchen("comms") : pickService("comms")}
          />
        </div>
        <div style={{ maxWidth: 1360, margin: "0 auto", padding: "22px clamp(14px,3vw,34px) 100px" }}>
          {ws === "admin" && (
            <>
              <AlertBanner role="Admin" />
              <div className="hide-lg hscroll" style={{ marginBottom: 16 }}>
                {ADMIN_NAV.map(([k, l]) => <button key={k} className={"chip" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}</button>)}
              </div>
              {tab === "dashboard" && <AdminDashboard setTab={setTab} />}
              {tab === "orders" && <AdminOrders />}
              {tab === "menu" && <AdminMenu />}
              {tab === "tables" && <AdminTables />}
              {tab === "inventory" && <AdminInventory />}
              {tab === "customers" && <AdminCustomers />}
              {tab === "reservations" && <AdminReservations />}
              {tab === "analytics" && <AdminAnalytics />}
              {tab === "comms" && <AdminComms sender={me.name} />}
              {tab === "staff" && <AdminStaff />}
              {tab === "settings" && <AdminSettings />}
            </>
          )}
          {ws === "kitchen" && (
            <>
              <div className="hide-lg hscroll" style={{ marginBottom: 16 }}>
                {KITCHEN_NAV.map(([k, l]) => <button key={k} className={"chip" + (kTab === k ? " on" : "")} onClick={() => setKTab(k)}>{l}</button>)}
              </div>
              <KitchenBoard sub={kTab} setSub={setKTab} />
            </>
          )}
          {ws === "service" && (
            <>
              <div className="hide-lg hscroll" style={{ marginBottom: 16 }}>
                {SERVICE_NAV.map(([k, l]) => <button key={k} className={"chip" + (sTab === k ? " on" : "")} onClick={() => setSTab(k)}>{l}</button>)}
              </div>
              <ServiceFloorplan sub={sTab} setSub={setSTab} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

type Preset = "Today" | "7 Days" | "30 Days" | "90 Days" | "This Year" | "Last Year" | "All 3 Years" | "Custom";

function AdminDashboard({ setTab }: { setTab: (t: AdminTab) => void }) {
  const { orders, lowStock, tables, products, shifts, reservations, activity, settings, setSettings, log, toast } = useApp();
  const [range, setRange] = useState<Preset>("Today");
  const [cat, setCat] = useState<"All" | Category>("All");
  const [otype, setOtype] = useState<"All" | Fulfillment>("All");
  const [customStart, setCustomStart] = useState(DAILY[DAILY.length - 14].d);
  const [customEnd, setCustomEnd] = useState(DAILY[DAILY.length - 1].d);
  const [selBar, setSelBar] = useState<number | null>(null);

  const slice = useMemo(() => {
    if (range === "Today") return DAILY.slice(-1);
    if (range === "7 Days") return DAILY.slice(-7);
    if (range === "30 Days") return DAILY.slice(-30);
    if (range === "90 Days") return DAILY.slice(-90);
    if (range === "This Year") return DAILY.filter((d) => d.d.startsWith("2026"));
    if (range === "Last Year") return DAILY.filter((d) => d.d.startsWith("2025"));
    if (range === "All 3 Years") return DAILY;
    return DAILY.filter((d) => d.d >= customStart && d.d <= customEnd);
  }, [range, customStart, customEnd]);

  const rev = slice.reduce((a, d) => a + (cat === "All" ? (otype === "All" ? d.rev : d.type[otype]) : d.cat[cat]), 0);
  const totalOrders = slice.reduce((a, d) => a + d.orders, 0);
  const newCust = slice.reduce((a, d) => a + d.newCustomers, 0);
  const refunds = slice.reduce((a, d) => a + d.refunds, 0);
  const prevRev = DAILY.slice(Math.max(0, DAILY.length - slice.length * 2), DAILY.length - slice.length).reduce((a, d) => a + d.rev, 0);
  const delta = prevRev > 0 ? Math.round(((rev - prevRev) / prevRev) * 100) : 12;

  const activeOrders = orders.filter((o) => !["completed", "cancelled", "refunded", "rejected"].includes(o.status)).length;
  const occupied = tables.filter((t) => t.state !== "Available" && t.state !== "Cleaning").length;
  const pendingRes = reservations.filter((r) => r.status === "Pending").length;

  const bars = range === "Today" ? hourly(DAILY[DAILY.length - 1].d, rev).map((v, i) => ({ l: HOURS[i], v }))
    : slice.length > 45 ? Array.from({ length: Math.min(18, Math.ceil(slice.length / 60)) }, (_, k) => {
      const chunk = slice.slice(k * Math.ceil(slice.length / 18), (k + 1) * Math.ceil(slice.length / 18));
      return { l: chunk[0]?.d.slice(2, 7) ?? "", v: chunk.reduce((a, d) => a + d.rev, 0) };
    }) : slice.slice(-14).map((d) => ({ l: d.d.slice(5), v: cat === "All" ? d.rev : d.cat[cat] }));
  const maxBar = Math.max(1, ...bars.map((b) => b.v));
  const tops = topProductsFor(range + cat, Math.max(12000, rev), products, 5);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <PageHead eyebrow={`${settings.branch || "BGC Flagship"} · ${slice.length} ${slice.length === 1 ? "day" : "days"}`} title="Operations Dashboard" right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={settings.branch} onChange={(e) => setSettings({ ...settings, branch: e.target.value })} style={{ width: 150, padding: "6px 10px" }}>
            <option>BGC Flagship</option><option>Makati Poblacion</option><option>Rockwell Atrium</option>
          </select>
          <button className="btn btn-o btn-sm" onClick={() => { log("Refreshed"); toast("Metrics refreshed"); }}><Icon n="refresh" s={14} /></button>
          <button className="btn btn-o btn-sm" onClick={() => { csvDownload(`hungry-moon-${range}.csv`, [["Date", "Orders", "Revenue", "NewCustomers"], ...slice.map((d) => [d.d, d.orders, d.rev, d.newCustomers])]); toast(`CSV exported (${slice.length} rows)`); }}><Icon n="download" s={14} /> CSV</button>
          <button className="btn btn-g btn-sm" onClick={() => { window.print(); toast("PDF print view ready"); }}><Icon n="download" s={14} /> PDF</button>
        </div>
      } />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <div className="hscroll">
          {(["Today", "7 Days", "30 Days", "90 Days", "This Year", "Last Year", "All 3 Years", "Custom"] as Preset[]).map((r) => (
            <button key={r} className={"chip" + (range === r ? " on" : "")} onClick={() => { setRange(r); setSelBar(null); }}>{r}</button>
          ))}
        </div>
        {range === "Custom" && (
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="date" value={customStart} max={customEnd} onChange={(e) => setCustomStart(e.target.value)} style={{ width: 140, padding: "6px 8px" }} />
            <input type="date" value={customEnd} min={customStart} max={ymd(TODAY)} onChange={(e) => setCustomEnd(e.target.value)} style={{ width: 140, padding: "6px 8px" }} />
          </div>
        )}
        <select value={cat} onChange={(e) => setCat(e.target.value as any)} style={{ width: 145, padding: "6px 10px" }}><option value="All">All Categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={otype} onChange={(e) => setOtype(e.target.value as any)} style={{ width: 145, padding: "6px 10px" }}><option value="All">All Channels</option>{(["Dine-In", "Pickup", "Take-Out", "Delivery"] as Fulfillment[]).map((t) => <option key={t}>{t}</option>)}</select>
      </div>

      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,210px),1fr))", gap: 12 }}>
        <button className="card hov kpi" style={{ textAlign: "left" }} onClick={() => setTab("analytics")}>
          <div className="eyebrow">Revenue ({delta >= 0 ? `+${delta}%` : `${delta}%`})</div><div className="v gold">{peso(rev)}</div>
        </button>
        <button className="card hov kpi" style={{ textAlign: "left" }} onClick={() => setTab("orders")}>
          <div className="eyebrow">Orders ({totalOrders.toLocaleString()})</div><div className="v">{activeOrders} live</div>
        </button>
        <button className="card hov kpi" style={{ textAlign: "left" }} onClick={() => setTab("customers")}>
          <div className="eyebrow">New Customers</div><div className="v">{newCust.toLocaleString()}</div>
        </button>
        <button className="card hov kpi" style={{ textAlign: "left", borderColor: lowStock.length ? "var(--danger)" : "var(--line)" }} onClick={() => setTab("inventory")}>
          <div className="eyebrow">Low-Stock / Staff</div><div className="v" style={{ color: lowStock.length ? "var(--danger)" : "var(--ok)" }}>{lowStock.length} / {shifts.length}</div>
        </button>
        <button className="card hov kpi" style={{ textAlign: "left" }} onClick={() => setTab("tables")}>
          <div className="eyebrow">Tables / Pending Res</div><div className="v">{occupied}/{tables.length} · {pendingRes}</div>
        </button>
        <button className="card hov kpi" style={{ textAlign: "left" }} onClick={() => setTab("analytics")}>
          <div className="eyebrow">Refunds / Prep</div><div className="v">{peso(refunds)}</div>
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))", gap: 18 }}>
        <section className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: 20 }}>Sales Pulse</h3>
            {selBar !== null && bars[selBar] && <span className="tag">{bars[selBar].l}: {peso(bars[selBar].v)}</span>}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 170 }}>
            {bars.map((b, i) => (
              <button key={b.l + i} onClick={() => setSelBar(i)} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 6 }}>
                <div className="bar" style={{ width: "100%", height: `${Math.max(8, (b.v / maxBar) * 100)}%`, background: selBar === i ? "var(--gold-l)" : "var(--gold)", opacity: selBar === null || selBar === i ? 1 : .45, borderRadius: "6px 6px 2px 2px" }} />
                <span className="muted" style={{ fontSize: 9.5 }}>{b.l}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card" style={{ padding: 20, display: "grid", gap: 12 }}>
          <h3 style={{ fontSize: 20 }}>Top Selling</h3>
          {tops.map((t) => (
            <div key={t.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, paddingBottom: 8, borderBottom: "1px solid var(--line)" }}>
              <div><div style={{ fontWeight: 500 }}>{t.name}</div><div className="muted" style={{ fontSize: 11.5 }}>{t.category} · {t.units.toLocaleString()} sold</div></div>
              <span className="gold serif">{peso(t.rev)}</span>
            </div>
          ))}
        </section>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 18 }}>
        <section className="card" style={{ padding: 20, display: "grid", gap: 10 }}>
          <h3 style={{ fontSize: 18 }}>Live Order Feed</h3>
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
              <span><b className="mono gold">{o.id}</b> · {o.customerName}</span>
              <span className="tag">{statusLabel(o)}</span>
            </div>
          ))}
        </section>
        <section className="card" style={{ padding: 20, display: "grid", gap: 8 }}>
          <h3 style={{ fontSize: 18 }}>Recent Activity</h3>
          {activity.slice(0, 5).map((a, i) => <div key={i} style={{ display: "flex", gap: 10, fontSize: 12.5 }}><span className="mono muted">{a.at}</span><span>{a.text}</span></div>)}
        </section>
      </div>
    </div>
  );
}

function AdminOrders() {
  const { orders, setOrderStatus, rejectOrder, refundOrder, products, placeOrder, toast } = useApp();
  const [q, setQ] = useState("");
  const [st, setSt] = useState("All");
  const [viewOrd, setViewOrd] = useState<Order | null>(null);
  const [reasonModal, setReasonModal] = useState<{ id: string; mode: "reject" | "refund" } | null>(null);
  const [reason, setReason] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [mGuest, setMGuest] = useState("Walk-in Guest");
  const [mDish, setMDish] = useState(products.find((p) => p.available && !p.archived)?.id ?? products[0]?.id ?? "");

  const list = orders.filter((o) => (st === "All" || o.status === st) && (!q || `${o.id} ${o.customerName} ${o.customerPhone ?? ""} ${o.visitType ?? ""}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <PageHead eyebrow={`${list.length} orders · 3-year history`} title="Order Management" right={
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-o btn-sm" onClick={() => { csvDownload("orders.csv", [["ID", "Guest", "Phone", "Email", "Mode", "Table", "CheckIn", "Date", "Status", "Total"], ...list.map((o) => [o.id, o.customerName, o.customerPhone ?? "", o.customerEmail ?? "", o.visitType ?? o.fulfillment.type, o.fulfillment.table ?? "", o.checkInTime ?? "", o.createdAt, o.status, o.total])]); toast("Exported orders CSV"); }}>Export CSV</button>
          <button className="btn btn-g btn-sm" onClick={() => setManualOpen(true)}>+ Manual Order</button>
        </div>
      } />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order ID, guest, phone…" style={{ maxWidth: 260 }} />
        <select value={st} onChange={(e) => setSt(e.target.value)} style={{ width: 170 }}>
          <option value="All">All Statuses</option>
          {[...STATUS_FLOW, "cancelled", "refunded", "on_hold", "rejected"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="card tw">
        <table className="t">
          <thead><tr><th>ID & Time</th><th>Customer & Contact</th><th>Visit / Table</th><th>Check-In</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {list.slice(0, 30).map((o) => (
              <tr key={o.id}>
                <td><button className="mono gold" onClick={() => setViewOrd(o)}>{o.id}</button><div className="muted" style={{ fontSize: 11 }}>{new Date(o.createdAt).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</div></td>
                <td><b>{o.customerName}</b><div className="muted" style={{ fontSize: 11 }}>{o.customerPhone} · {o.customerEmail}</div></td>
                <td><span className="tag dim">{o.visitType ?? o.fulfillment.type}</span>{o.fulfillment.table ? ` · T${o.fulfillment.table}` : ""}</td>
                <td className="muted">{o.checkInTime ?? "—"}</td>
                <td className="gold">{peso(o.total)}</td>
                <td><span className="tag">{statusLabel(o)}</span></td>
                <td>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="btn-t" onClick={() => setViewOrd(o)} aria-label="View Details"><Icon n="eye" s={14} /></button>
                    {o.status === "received" && <button className="btn btn-g btn-sm" onClick={() => setOrderStatus(o.id, "accepted")}>Accept</button>}
                    {o.status === "received" && <button className="btn btn-o btn-sm" onClick={() => setReasonModal({ id: o.id, mode: "reject" })}>Reject</button>}
                    {o.status === "completed" && <button className="btn btn-o btn-sm" onClick={() => setReasonModal({ id: o.id, mode: "refund" })}>Refund</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {viewOrd && (
        <Modal title={`Order ${viewOrd.id}`} onClose={() => setViewOrd(null)}>
          <div style={{ display: "grid", gap: 10, fontSize: 13 }}>
            <div><b>{viewOrd.customerName}</b> · {viewOrd.customerPhone} · {viewOrd.customerEmail}</div>
            <div className="muted">Address / Location: {viewOrd.customerAddress || viewOrd.fulfillment.address || "Dine-in"}</div>
            <div className="muted">Visit Type: <span className="tag">{viewOrd.visitType ?? viewOrd.fulfillment.type}</span> {viewOrd.fulfillment.table ? `· Table ${viewOrd.fulfillment.table}` : ""} {viewOrd.checkInTime ? `· Checked in ${viewOrd.checkInTime}` : ""}</div>
            <div className="divider" />
            {viewOrd.items.map((i, k) => <div key={k} style={{ display: "flex", justifyContent: "space-between" }}><span>{i.qty}× {i.name}</span><span>{peso(i.price * i.qty)}</span></div>)}
            <div className="divider" />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16 }} className="serif"><span>Total ({viewOrd.payment.method})</span><span className="gold">{peso(viewOrd.total)}</span></div>
          </div>
        </Modal>
      )}
      {reasonModal && (
        <Modal title={`${reasonModal.mode === "reject" ? "Reject" : "Refund"} ${reasonModal.id}`} onClose={() => setReasonModal(null)}>
          <form onSubmit={(e) => { e.preventDefault(); if (!reason.trim()) return; if (reasonModal.mode === "reject") rejectOrder(reasonModal.id, reason); else refundOrder(reasonModal.id, reason); setReason(""); setReasonModal(null); }} style={{ display: "grid", gap: 12 }}>
            <label className="f">Reason<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Out of stock / Customer request" required /></label>
            <button className="btn btn-g">Confirm</button>
          </form>
        </Modal>
      )}
      {manualOpen && (() => {
        const activeDishes = products.filter((p) => p.available && !p.archived);
        const dishId = activeDishes.some((p) => p.id === mDish) ? mDish : activeDishes[0]?.id ?? "";
        return (
          <Modal title="Create Manual Order" onClose={() => setManualOpen(false)}>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!dishId) return toast("No available dishes");
              const res = placeOrder({ lines: [{ key: dishId, productId: dishId, qty: 1, mods: [], modPrice: 0, note: "" }], fulfillment: { type: "Pickup", time: "ASAP (20–30 min)" }, method: "Cash", payStatus: "Pay on Pickup", isDirect: true, guestName: mGuest });
              if (!res.ok) return toast(res.error ?? "Order failed");
              setManualOpen(false);
              toast(`Manual order ${res.id} created`);
            }} style={{ display: "grid", gap: 12 }}>
              <label className="f">Guest Name<input value={mGuest} onChange={(e) => setMGuest(e.target.value)} required /></label>
              <label className="f">Dish<select value={dishId} onChange={(e) => setMDish(e.target.value)}>{activeDishes.map((p) => <option key={p.id} value={p.id}>{p.name} ({peso(p.price)})</option>)}</select></label>
              <button className="btn btn-g">Submit Order</button>
            </form>
          </Modal>
        );
      })()}
    </div>
  );
}

function AdminMenu() {
  const { products, updateProduct, addProduct, deleteProduct, toast } = useApp();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Partial<MenuItem> | null>(null);
  const [bulkPct, setBulkPct] = useState(5);

  const list = products.filter((p) => (cat === "All" || p.category === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  const saveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name?.trim() || !editing.price) return toast("Name and price required");
    if (editing.id) { updateProduct(editing.id, editing); toast("Dish updated across all portals"); }
    else {
      addProduct({
        name: editing.name, category: (editing.category as Category) ?? "Mains", price: +editing.price, cost: +(editing.cost ?? Math.round(+editing.price * 0.3)),
        station: (editing.station as Station) ?? "Grill", allergens: editing.allergens ?? [], menuPeriod: "All Day",
        calories: +(editing.calories ?? 450), prep: +(editing.prep ?? 15), description: editing.description ?? "", ingredients: editing.ingredients ?? ["House seasoning"],
        tags: editing.tags ?? ["New"], dietary: editing.dietary ?? [], image: editing.image || products[0]?.image || "",
        rating: 4.8, reviews: 1, available: editing.available ?? true, modifiers: editing.modifiers ?? [],
      });
      toast("New dish published");
    }
    setEditing(null);
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <PageHead eyebrow="Catalog Sync" title="Menu & Products" right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-o btn-sm" onClick={() => { products.forEach((p) => updateProduct(p.id, { price: Math.round(p.price * (1 + bulkPct / 100)) })); toast(`Adjusted all prices by ${bulkPct}%`); }}>Bulk +{bulkPct}%</button>
          <button className="btn btn-o btn-sm" onClick={() => { csvDownload("menu.csv", [["ID", "Name", "Category", "Price", "Cost", "Station"], ...products.map((p) => [p.id, p.name, p.category, p.price, p.cost, p.station])]); toast("Exported menu CSV"); }}>CSV</button>
          <button className="btn btn-g btn-sm" onClick={() => setEditing({ category: "Mains", price: 450, cost: 140, station: "Grill", calories: 500, prep: 18, available: true, dietary: [], tags: ["Chef's Pick"], modifiers: [] })}><Icon n="plus" s={15} /> Add Dish</button>
        </div>
      } />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <div className="hscroll">{["All", ...CATEGORIES].map((c) => <button key={c} className={"chip" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}</div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" style={{ width: 200 }} />
        <input type="number" value={bulkPct} onChange={(e) => setBulkPct(+e.target.value)} style={{ width: 70, padding: 6 }} aria-label="Bulk %" />
      </div>
      <div className="card tw">
        <table className="t">
          <thead><tr><th>Product</th><th>Station</th><th>Price</th><th>Margin</th><th>Available</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} style={{ opacity: p.archived ? .45 : 1 }}>
                <td><b>{p.name}</b><div className="muted" style={{ fontSize: 11 }}>{p.category} · {p.menuPeriod}</div></td>
                <td>{p.station}</td>
                <td><input type="number" value={p.price} onChange={(e) => updateProduct(p.id, { price: Math.max(1, +e.target.value) })} style={{ width: 84, padding: "4px 8px" }} /></td>
                <td className="gold">{Math.round(((p.price - p.cost) / Math.max(1, p.price)) * 100)}%</td>
                <td><Toggle on={p.available} label={`Toggle ${p.name}`} set={(v) => { updateProduct(p.id, { available: v }); toast(`${p.name} ${v ? "available" : "86'd"}`); }} /></td>
                <td>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="btn-t" onClick={() => setEditing(p)} aria-label="Edit"><Icon n="edit" s={15} /></button>
                    <button className="btn-t" onClick={() => { updateProduct(p.id, { archived: !p.archived }); toast(p.archived ? "Restored" : "Archived"); }} aria-label="Archive"><Icon n="box" s={15} /></button>
                    <button className="btn-t" style={{ color: "var(--danger)" }} onClick={() => deleteProduct(p.id)} aria-label="Delete"><Icon n="trash" s={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing.id ? "Edit Dish" : "New Dish"} onClose={() => setEditing(null)}>
          <form onSubmit={saveForm} style={{ display: "grid", gap: 12 }}>
            <label className="f">Name<input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required /></label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <label className="f">Category<select value={editing.category ?? "Mains"} onChange={(e) => setEditing({ ...editing, category: e.target.value as Category })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="f">Station<select value={editing.station ?? "Grill"} onChange={(e) => setEditing({ ...editing, station: e.target.value as Station })}>{STATIONS.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="f">Price (₱)<input type="number" value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: +e.target.value })} required /></label>
            </div>
            <label className="f">Description<textarea rows={2} value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
            <label className="f">Upload Dish Image (JPG, PNG, WEBP, SVG)<input type="file" accept="image/*" onChange={(e) => readImgFile(e.target.files?.[0], (u) => setEditing({ ...editing, image: u }))} /></label>
            {editing.image && <img src={editing.image} alt="" style={{ width: 96, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid var(--line)" }} />}
            <button className="btn btn-g">Save Dish</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function AdminTables() {
  const { tables, setTables, removeTable, toggleTableReserved, toast } = useApp();
  const [qrTable, setQrTable] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <PageHead eyebrow="Floor & Unique QR Codes" title="Tables & QR Codes" right={<button className="btn btn-g btn-sm" onClick={() => { const nextId = String(Math.max(0, ...tables.map((t) => +t.id || 0)) + 1); setTables((ts) => [...ts, { id: nextId, seats: 4, state: "Available", zone: "Celestial Hall" }]); toast(`Added Table ${nextId}`); }}>+ Add Table</button>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
        {tables.map((t) => (
          <div key={t.id} className="card" style={{ padding: 16, display: "grid", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="serif" style={{ fontSize: 22 }}>Table {t.id}</span><span className={"tag " + (t.state === "Reserved" ? "red" : "")}>{t.state}</span></div>
            <div className="muted" style={{ fontSize: 12 }}>{t.zone} · {t.seats} seats</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              <button className="btn btn-o btn-sm" style={{ flex: 1 }} onClick={() => setQrTable(t.id)}>Unique QR</button>
              <button className="btn btn-o btn-sm" onClick={() => toggleTableReserved(t.id)}>{t.state === "Reserved" ? "Free" : "Reserve"}</button>
              <button className="btn-t" style={{ color: "var(--danger)" }} onClick={() => removeTable(t.id)} aria-label="Remove table"><Icon n="trash" s={14} /></button>
            </div>
          </div>
        ))}
      </div>
      {qrTable && (() => {
        const seed = hashStr("HM-QR-" + qrTable + "-BGC");
        return (
          <Modal title={`Unique QR · Table ${qrTable}`} onClose={() => setQrTable(null)}>
            <div style={{ display: "grid", gap: 14, justifyItems: "center", textAlign: "center" }}>
              <svg width="180" height="180" viewBox="0 0 21 21" style={{ background: "#fff", padding: 10, borderRadius: 12 }}>
                {Array.from({ length: 21 * 21 }, (_, idx) => {
                  const x = idx % 21, y = Math.floor(idx / 21);
                  const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
                  const on = finder ? ((x === 0 || x === 6 || y === 0 || y === 6 || x === 14 || x === 20 || y === 14 || y === 20) || (x >= 2 && x <= 4 && y >= 2 && y <= 4) || (x >= 16 && x <= 18 && y >= 2 && y <= 4) || (x >= 2 && x <= 4 && y >= 16 && y <= 18)) : (((seed ^ (x * 31 + y * 17)) >>> ((x + y) % 5)) & 1) === 1;
                  return on ? <rect key={idx} x={x} y={y} width={1} height={1} fill="#0A0A0F" /> : null;
                })}
              </svg>
              <div className="mono gold">{`${location.origin}/#/qr/${qrTable}`}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-o btn-sm" onClick={() => go(`/qr/${qrTable}`)}>Test QR Link</button>
                <button className="btn btn-g btn-sm" onClick={() => window.print()}>Print QR Card</button>
              </div>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}

function AdminInventory() {
  const { ingredients, lowStock, adjustIngredient, products, recipes, setRecipes, purchaseOrders, setPurchaseOrders, wastage, toast } = useApp();
  const [sub, setSub] = useState<"stock" | "pos" | "suppliers" | "waste" | "recipes">("stock");
  const [adj, setAdj] = useState<Ingredient | null>(null);
  const [adjMode, setAdjMode] = useState<"set" | "inc" | "dec">("set");
  const [adjVal, setAdjVal] = useState("");
  const [adjReason, setAdjReason] = useState("Daily count");
  const [selDish, setSelDish] = useState(products[0]?.id ?? "");
  const [draft, setDraft] = useState(recipes.find((r) => r.productId === products[0]?.id)?.items ?? []);
  useEffect(() => { setDraft(recipes.find((r) => r.productId === selDish)?.items ?? []); }, [selDish, recipes]);

  const invValue = ingredients.reduce((a, i) => a + i.qty * i.cost, 0);
  const applyAdj = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adj) return;
    const v = parseFloat(adjVal); if (isNaN(v) || v < 0) return;
    const next = adjMode === "set" ? v : adjMode === "inc" ? adj.qty + v : adj.qty - v;
    if (next < 0) return toast("Quantity cannot be negative");
    adjustIngredient(adj.id, next, adjReason); toast("Stock updated"); setAdj(null);
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <PageHead eyebrow="Supply & Recipes" title="Inventory & Procurement" right={
        <div className="hscroll">
          {([["stock", "Ingredients"], ["pos", `Purchase Orders (${purchaseOrders.length})`], ["suppliers", "Suppliers"], ["waste", "Wastage Log"], ["recipes", "Recipe Builder"]] as const).map(([k, lb]) => (
            <button key={k} className={"chip" + (sub === k ? " on" : "")} onClick={() => setSub(k)}>{lb}</button>
          ))}
        </div>
      } />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
        <div className="card kpi"><div className="eyebrow">Inventory Value</div><div className="v gold">{peso(Math.round(invValue))}</div></div>
        <div className="card kpi" style={{ borderColor: lowStock.length ? "var(--danger)" : "var(--line)" }}><div className="eyebrow">Low-Stock Alerts</div><div className="v" style={{ color: lowStock.length ? "var(--danger)" : "var(--ok)" }}>{lowStock.length}</div></div>
        <div className="card kpi"><div className="eyebrow">Food Cost %</div><div className="v">31.4%</div></div>
      </div>

      {sub === "stock" && (
        <div className="card tw">
          <table className="t">
            <thead><tr><th>ID</th><th>Ingredient</th><th>Qty</th><th>Min</th><th>Expiry</th><th>Supplier</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {ingredients.map((i) => (
                <tr key={i.id} className={i.qty <= i.min ? "warn" : ""}>
                  <td className="mono muted">{i.id}</td><td><b>{i.name}</b></td><td>{i.qty} {i.unit}</td><td className="muted">{i.min} {i.unit}</td>
                  <td className="muted">{i.expiry}</td><td className="muted">{i.supplier}</td>
                  <td><span className={"tag " + (i.qty <= 0 || i.qty <= i.min ? "red" : "green")}>{i.qty <= 0 ? "Out" : i.qty <= i.min ? "Low" : "OK"}</span></td>
                  <td><button className="btn btn-o btn-sm" onClick={() => { setAdj(i); setAdjVal(String(i.qty)); }}>Adjust</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sub === "pos" && (
        <div className="card tw">
          <table className="t">
            <thead><tr><th>PO #</th><th>Date</th><th>Supplier</th><th>Ingredient</th><th>Qty</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {purchaseOrders.slice(0, 30).map((po) => (
                <tr key={po.id}>
                  <td className="mono gold">{po.id}</td><td className="muted">{po.date}</td><td>{po.supplier}</td><td>{po.ingredient}</td><td>{po.qty} {po.unit}</td><td className="gold">{peso(po.totalCost)}</td>
                  <td><span className={"tag " + (po.status === "Received" ? "green" : po.status === "Cancelled" ? "red" : "")}>{po.status}</span></td>
                  <td>{po.status !== "Received" && po.status !== "Cancelled" && (
                    <button className="btn btn-g btn-sm" onClick={() => { setPurchaseOrders((ps) => ps.map((x) => x.id === po.id ? { ...x, status: "Received" } : x)); toast(`${po.id} received`); }}>Receive</button>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sub === "suppliers" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12 }}>
          {SEED_SUPPLIERS.map((s) => (
            <div key={s.id} className="card" style={{ padding: 16, display: "grid", gap: 6 }}>
              <div className="eyebrow">{s.id} · Lead {s.leadDays}d</div>
              <h3 style={{ fontSize: 18 }}>{s.name}</h3>
              <div className="muted" style={{ fontSize: 12.5 }}>{s.category}</div>
              <div className="muted" style={{ fontSize: 12 }}>{s.contact} · {s.phone}</div>
            </div>
          ))}
        </div>
      )}

      {sub === "waste" && (
        <div className="card tw">
          <table className="t">
            <thead><tr><th>ID</th><th>Date</th><th>Ingredient</th><th>Qty</th><th>Reason</th><th>Loss</th></tr></thead>
            <tbody>{wastage.map((w) => <tr key={w.id}><td className="mono muted">{w.id}</td><td>{w.date}</td><td>{w.name}</td><td>{w.qty} {w.unit}</td><td>{w.reason}</td><td className="gold">{peso(w.cost)}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {sub === "recipes" && (
        <div className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
          <label className="f">Dish<select value={selDish} onChange={(e) => setSelDish(e.target.value)}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
            <div style={{ maxHeight: 240, overflowY: "auto", display: "grid", gap: 6 }}>
              {ingredients.map((ing) => (
                <label key={ing.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                  <input type="checkbox" checked={draft.some((d) => d.ingredientId === ing.id)} onChange={() => setDraft((d) => d.some((x) => x.ingredientId === ing.id) ? d.filter((x) => x.ingredientId !== ing.id) : [...d, { ingredientId: ing.id, qty: 0.1, unit: ing.unit }])} />
                  {ing.name}
                </label>
              ))}
            </div>
            <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
              {draft.map((d) => (
                <div key={d.ingredientId} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ flex: 1 }}>{ingredients.find((x) => x.id === d.ingredientId)?.name}</span>
                  <input type="number" step="0.01" value={d.qty} onChange={(e) => setDraft((ds) => ds.map((x) => x.ingredientId === d.ingredientId ? { ...x, qty: +e.target.value } : x))} style={{ width: 80, padding: 5 }} />
                  <span>{d.unit}</span>
                </div>
              ))}
              <button className="btn btn-g btn-sm" disabled={!draft.length} onClick={() => { setRecipes((rs) => [...rs.filter((r) => r.productId !== selDish), { productId: selDish, items: draft, updatedAt: ymd(TODAY) }]); toast("Recipe saved"); }}>Save Recipe</button>
            </div>
          </div>
        </div>
      )}

      {adj && (
        <Modal title={`Adjust · ${adj.name}`} onClose={() => setAdj(null)}>
          <form onSubmit={applyAdj} style={{ display: "grid", gap: 12 }}>
            <div className="hscroll">{([["set", "Set New"], ["inc", "Increase"], ["dec", "Decrease"]] as const).map(([m, lb]) => <button type="button" key={m} className={"chip" + (adjMode === m ? " on" : "")} onClick={() => setAdjMode(m)}>{lb}</button>)}</div>
            <label className="f">Amount ({adj.unit})<input type="number" step="0.1" value={adjVal} onChange={(e) => setAdjVal(e.target.value)} required /></label>
            <label className="f">Reason<input value={adjReason} onChange={(e) => setAdjReason(e.target.value)} required /></label>
            <button className="btn btn-g">Apply</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function AdminCustomers() {
  const { promos, setPromos, giftCards, toast } = useApp();
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("All");
  const [detail, setDetail] = useState<typeof SEED_CUSTOMERS[0] | null>(null);
  const [newPromo, setNewPromo] = useState(false);
  const [title, setTitle] = useState(""); const [code, setCode] = useState(""); const [disc, setDisc] = useState("15% off");

  const list = SEED_CUSTOMERS.filter((c) => (seg === "All" || c.segment === seg) && (!q || c.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <PageHead eyebrow={`${list.length} CRM profiles`} title="Customers, Promos & Gift Cards" right={<button className="btn btn-g btn-sm" onClick={() => setNewPromo(true)}>+ New Promotion</button>} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guest…" style={{ maxWidth: 260 }} />
        <div className="hscroll">{["All", "VIP", "Regular", "New", "Lapsed"].map((s) => <button key={s} className={"chip" + (seg === s ? " on" : "")} onClick={() => setSeg(s)}>{s}</button>)}</div>
      </div>
      <div className="card tw">
        <table className="t">
          <thead><tr><th>ID</th><th>Customer</th><th>Segment</th><th>Tier</th><th>Orders</th><th>Spent</th><th>Points</th><th>Last</th></tr></thead>
          <tbody>
            {list.slice(0, 16).map((c) => (
              <tr key={c.id} onClick={() => setDetail(c)} style={{ cursor: "pointer" }}>
                <td className="mono muted">{c.id}</td><td><b>{c.name}</b><div className="muted" style={{ fontSize: 11 }}>{c.email}</div></td>
                <td><span className="tag dim">{c.segment}</span></td><td><span className="tag">{c.tier}</span></td><td>{c.orders}</td><td className="gold">{peso(c.spent)}</td><td>{c.points}</td><td className="muted">{c.last}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12 }}>
        {promos.map((p) => (
          <div key={p.id} className="card" style={{ padding: 14, display: "grid", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono gold">{p.code}</span><span className={"tag " + (p.active ? "green" : "dim")}>{p.active ? "Active" : "Paused"}</span></div>
            <div className="serif" style={{ fontSize: 16 }}>{p.title}</div>
            <div className="muted" style={{ fontSize: 12 }}>{p.discount} · {p.redemptions} uses</div>
            <button className="btn btn-o btn-sm" onClick={() => { setPromos((ps) => ps.map((x) => x.id === p.id ? { ...x, active: !x.active } : x)); toast("Updated"); }}>{p.active ? "Pause" : "Resume"}</button>
          </div>
        ))}
        {giftCards.map((g) => (
          <div key={g.code} className="card" style={{ padding: 14, display: "grid", gap: 6 }}>
            <span className="eyebrow">Gift Card</span>
            <div className="mono gold">{g.code}</div>
            <div className="muted" style={{ fontSize: 12 }}>{g.owner} · Bal {peso(g.balance)}</div>
          </div>
        ))}
      </div>
      {detail && <Modal title={detail.name} onClose={() => setDetail(null)}><div style={{ display: "grid", gap: 8, fontSize: 13 }}><div>Segment: <b>{detail.segment}</b> · {detail.tier}</div><div>Favourite: <b>{detail.favorite}</b></div><div>Lifetime Spend: <b className="gold">{peso(detail.spent)}</b> ({detail.orders} orders)</div></div></Modal>}
      {newPromo && (
        <Modal title="New Promotion" onClose={() => setNewPromo(false)}>
          <form onSubmit={(e) => { e.preventDefault(); setPromos((ps) => [{ id: "PR" + (ps.length + 1), title, category: "Campaign", description: "Promotional offer", discount: disc, code: code.toUpperCase(), expiry: "2026-12-31", active: true, redemptions: 0 }, ...ps]); setNewPromo(false); toast("Created"); }} style={{ display: "grid", gap: 12 }}>
            <label className="f">Title<input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
            <label className="f">Code<input value={code} onChange={(e) => setCode(e.target.value)} required /></label>
            <label className="f">Discount<input value={disc} onChange={(e) => setDisc(e.target.value)} required /></label>
            <button className="btn btn-g">Publish</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function AdminReservations() {
  const { reservations, setReservations, waitlist, setWaitlist, reviews, setReviews, tickets, setTickets, toast } = useApp();
  const [view, setView] = useState<"Day" | "Week" | "Month">("Month");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyTxt, setReplyTxt] = useState("");
  const todayStr = ymd(TODAY);
  const list = reservations.filter((r) => (view === "Day" ? r.date === todayStr : view === "Week" ? Math.abs((new Date(r.date).getTime() - TODAY.getTime()) / 86400000) <= 7 : true));

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <PageHead eyebrow="Bookings, Waitlist & Reviews" title="Reservations & Engagement" right={
        <div className="hscroll">{(["Day", "Week", "Month"] as const).map((v) => <button key={v} className={"chip" + (view === v ? " on" : "")} onClick={() => setView(v)}>{v}</button>)}</div>
      } />
      <div className="card tw">
        <table className="t">
          <thead><tr><th>ID</th><th>Date & Time</th><th>Guest</th><th>Party</th><th>Venue</th><th>Table</th><th>Status</th></tr></thead>
          <tbody>
            {list.slice(0, 12).map((r) => (
              <tr key={r.id}>
                <td className="mono muted">{r.id}</td><td>{r.date} · {r.time}</td><td><b>{r.name}</b></td><td>{r.guests}</td><td>{r.venue}</td>
                <td><input value={r.table ?? ""} placeholder="—" onChange={(e) => setReservations((rs) => rs.map((x) => (x.id === r.id ? { ...x, table: e.target.value } : x)))} style={{ width: 52, padding: 4 }} /></td>
                <td>
                  <select value={r.status} onChange={(e) => { setReservations((rs) => rs.map((x) => (x.id === r.id ? { ...x, status: e.target.value as Reservation["status"] } : x))); toast("Updated"); }} style={{ width: 120, padding: 4 }}>
                    {["Pending", "Confirmed", "Seated", "Completed", "No-Show", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
        <section className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
          <h3 style={{ fontSize: 18 }}>Waitlist ({waitlist.length})</h3>
          {waitlist.map((w) => (
            <div key={w.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }}>
              <span><b>{w.name}</b> ({w.guests}p · ~{w.quotedMin}m)</span>
              <button className="btn btn-o btn-sm" onClick={() => setWaitlist((ws) => ws.map((x) => x.id === w.id ? { ...x, status: "Seated" } : x))}>{w.status}</button>
            </div>
          ))}
        </section>
        <section className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
          <h3 style={{ fontSize: 18 }}>Reviews</h3>
          {reviews.slice(0, 4).map((r) => (
            <div key={r.id} style={{ fontSize: 12.5, display: "grid", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><b>{r.name}</b><span className="gold">{r.rating} ★</span></div>
              <span className="muted">{r.comment}</span>
              {r.reply ? <span className="gold" style={{ fontSize: 11.5 }}>Reply: {r.reply}</span> : replyId === r.id ? (
                <div style={{ display: "flex", gap: 6 }}><input value={replyTxt} onChange={(e) => setReplyTxt(e.target.value)} style={{ padding: 4 }} /><button className="btn btn-g btn-sm" onClick={() => { setReviews((rs) => rs.map((x) => x.id === r.id ? { ...x, reply: replyTxt } : x)); setReplyId(null); }}>Send</button></div>
              ) : <button className="btn-t" style={{ justifySelf: "start", fontSize: 11 }} onClick={() => setReplyId(r.id)}>Reply</button>}
            </div>
          ))}
        </section>
        <section className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
          <h3 style={{ fontSize: 18 }}>Support Tickets</h3>
          {tickets.map((t) => (
            <div key={t.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
              <span>{t.subject} <span className="muted">({t.channel})</span></span>
              <select value={t.status} onChange={(e) => setTickets((ts) => ts.map((x) => x.id === t.id ? { ...x, status: e.target.value as any } : x))} style={{ width: 110, padding: 3 }}><option>Open</option><option>In Progress</option><option>Resolved</option></select>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function AdminAnalytics() {
  const { products, cashSession, auditLogs, toast } = useApp();
  const [tab, setTab] = useState<"Daily" | "Weekly" | "Monthly" | "All 3 Years">("Daily");
  const [calMonth, setCalMonth] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const [pending, setPending] = useState(ymd(TODAY));
  const [applied, setApplied] = useState(ymd(TODAY));
  const [selBar, setSelBar] = useState<number | null>(null);

  const day = DAILY.find((d) => d.d === applied) ?? DAILY[DAILY.length - 1];
  const weekSlice = useMemo(() => { const i = DAILY.findIndex((d) => d.d === applied); return DAILY.slice(Math.max(0, i - 6), i + 1); }, [applied]);
  const monthSlice = useMemo(() => DAILY.filter((d) => d.d.slice(0, 7) === applied.slice(0, 7)), [applied]);
  const activeSlice = tab === "Daily" ? [day] : tab === "Weekly" ? weekSlice : tab === "Monthly" ? monthSlice : DAILY;

  const rev = activeSlice.reduce((a, d) => a + d.rev, 0);
  const ords = activeSlice.reduce((a, d) => a + d.orders, 0);
  const tips = activeSlice.reduce((a, d) => a + d.tips, 0);
  const refunds = activeSlice.reduce((a, d) => a + d.refunds, 0);
  const aov = Math.round(rev / Math.max(1, ords));
  const bars = tab === "Daily" ? hourly(day.d, day.rev).map((v, i) => ({ l: HOURS[i], v }))
    : tab === "All 3 Years" ? Array.from({ length: 12 }, (_, k) => {
      const c = DAILY.slice(k * 90, (k + 1) * 90);
      return { l: c[0]?.d.slice(2, 7) ?? "", v: c.reduce((a, d) => a + d.rev, 0) };
    }) : activeSlice.map((d) => ({ l: d.d.slice(8), v: d.rev }));
  const maxBar = Math.max(1, ...bars.map((b) => b.v));
  const tops = topProductsFor(tab + applied, rev, products, 6);

  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const firstDow = new Date(y, m, 1).getDay(), daysInMonth = new Date(y, m + 1, 0).getDate();
  const minYmd = DAILY[0].d, maxYmd = ymd(TODAY);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <PageHead eyebrow="3-Year Dataset (Dec 2023 – Dec 2026)" title="Reports, Menu Engineering & Finance" right={
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-o btn-sm" onClick={() => { csvDownload(`analytics-${tab}.csv`, [["Date", "Orders", "Rev", "Tips", "Refunds"], ...activeSlice.map((d) => [d.d, d.orders, d.rev, d.tips, d.refunds])]); toast("Exported 3Y CSV"); }}><Icon n="download" s={14} /> CSV</button>
          <button className="btn btn-g btn-sm" onClick={() => window.print()}><Icon n="download" s={14} /> PDF</button>
        </div>
      } />

      <div className="hscroll">{(["Daily", "Weekly", "Monthly", "All 3 Years"] as const).map((t) => <button key={t} className={"chip" + (tab === t ? " on" : "")} onClick={() => { setTab(t); setSelBar(null); }}>{t}</button>)}</div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 18 }}>
        <section className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <button className="btn-t" onClick={() => setCalMonth(new Date(y, m - 1, 1))}><Icon n="chevL" /></button>
            <b>{calMonth.toLocaleString("en-US", { month: "long", year: "numeric" })}</b>
            <button className="btn-t" onClick={() => setCalMonth(new Date(y, m + 1, 1))}><Icon n="chevR" /></button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, textAlign: "center", fontSize: 11 }}>
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => <div key={w} className="muted">{w}</div>)}
            {Array.from({ length: firstDow }).map((_, i) => <div key={"e" + i} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const ds = `${y}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
              const disabled = ds > maxYmd || ds < minYmd;
              return <button key={ds} disabled={disabled} onClick={() => setPending(ds)} style={{ padding: "5px 0", borderRadius: 7, background: ds === pending ? "var(--gold)" : ds === applied ? "var(--gold-d)" : "transparent", color: ds === pending ? "var(--bg)" : "var(--fg)" }}>{i + 1}</button>;
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button className="btn btn-o btn-sm" onClick={() => { setPending(maxYmd); setApplied(maxYmd); }}>Today</button>
            <button className="btn btn-g btn-sm" onClick={() => setApplied(pending)}>Apply Date</button>
          </div>
        </section>

        <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
            <div className="card kpi"><div className="eyebrow">Revenue</div><div className="v gold">{peso(rev)}</div></div>
            <div className="card kpi"><div className="eyebrow">Orders</div><div className="v">{ords.toLocaleString()}</div></div>
            <div className="card kpi"><div className="eyebrow">AOV</div><div className="v">{peso(aov)}</div></div>
            <div className="card kpi"><div className="eyebrow">Tips / Refunds</div><div className="v">{peso(tips)}</div></div>
          </div>
          <div className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><h3 style={{ fontSize: 18 }}>{tab} Trend</h3>{selBar !== null && bars[selBar] && <span className="tag">{bars[selBar].l}: {peso(bars[selBar].v)}</span>}</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 140 }}>
              {bars.map((b, i) => <button key={b.l + i} onClick={() => setSelBar(i)} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 4 }}><div className="bar" style={{ width: "100%", height: `${Math.max(8, (b.v / maxBar) * 100)}%`, background: selBar === i ? "var(--gold-l)" : "var(--gold)", borderRadius: "4px 4px 1px 1px" }} /><span className="muted" style={{ fontSize: 9 }}>{b.l}</span></button>)}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
        <div className="card" style={{ padding: 18, display: "grid", gap: 8 }}>
          <h3 style={{ fontSize: 18 }}>Menu Engineering Matrix</h3>
          {tops.map((t, i) => <div key={t.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}><span>{t.name}</span><span className="tag">{i < 2 ? "Star" : i < 4 ? "Plowhorse" : "Puzzle"}</span></div>)}
        </div>
        <div className="card" style={{ padding: 18, display: "grid", gap: 8 }}>
          <h3 style={{ fontSize: 18 }}>Finance & Z-Report</h3>
          <div style={{ fontSize: 13 }}>Cash Drawer ({cashSession.id}): <b className="gold">{cashSession.status}</b></div>
          <div style={{ fontSize: 13 }} className="muted">Float {peso(cashSession.openingFloat)} + Sales {peso(cashSession.cashSales)}</div>
          <div style={{ fontSize: 13 }} className="muted">Period Tax (8%): {peso(Math.round(rev * 0.08))} · Refunds: {peso(refunds)}</div>
        </div>
        <div className="card" style={{ padding: 18, display: "grid", gap: 8 }}>
          <h3 style={{ fontSize: 18 }}>Audit Log</h3>
          {auditLogs.slice(0, 5).map((a) => <div key={a.id} style={{ fontSize: 12 }}><span className="mono muted">{a.at.slice(11)}</span> <b>{a.actor}</b>: {a.action} ({a.target})</div>)}
        </div>
      </div>
    </div>
  );
}

function AdminStaff() {
  const { staff, setStaff, shifts, auditLogs, toast } = useApp();
  const [modal, setModal] = useState<Partial<StaffMember> & { confirm?: string } | null>(null);
  const [err, setErr] = useState("");
  const [logQ, setLogQ] = useState("");
  const openNew = () => { setErr(""); setModal({ name: "", username: "", email: "", phone: "", role: "Floor Service", status: "Active", password: "", confirm: "", pin: "4444", perms: { ...ROLE_PERMS["Floor Service"] } }); };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal?.name?.trim() || !modal.username?.trim() || !/^\S+@\S+\.\S+$/.test(modal.email ?? "")) return setErr("Valid name, username and email required.");
    if (!modal.id && (!modal.password || modal.password.length < 6 || modal.password !== modal.confirm)) return setErr("New account needs matching 6+ char password.");
    if (modal.id) { setStaff((ss) => ss.map((s) => (s.id === modal.id ? { ...s, ...modal } as StaffMember : s))); toast("Updated"); }
    else { setStaff((ss) => [...ss, { id: "ST-" + String(ss.length + 1).padStart(2, "0"), name: modal.name!, username: modal.username!.toLowerCase(), email: modal.email!, phone: modal.phone ?? "", role: modal.role!, status: "Active", lastLogin: "Never", password: modal.password!, pin: modal.pin || "4444", perms: modal.perms! }]); toast("Created"); }
    setModal(null);
  };
  return (
    <div style={{ display: "grid", gap: 22 }}>
      <PageHead eyebrow={`${staff.length} team · ${shifts.filter((s) => s.clockedIn && !s.clockedOut).length} clocked in`} title="Staff, Attendance & Access Logs" right={<button className="btn btn-g btn-sm" onClick={openNew}>+ Add Staff Account</button>} />
      <div className="card tw">
        <table className="t">
          <thead><tr><th>ID</th><th>Name</th><th>Username / PIN</th><th>Role</th><th>Last Login</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td className="mono muted">{s.id}</td><td><b>{s.name}</b><div className="muted" style={{ fontSize: 11 }}>{s.email}</div></td>
                <td className="mono">{s.username} · PIN {s.pin}</td><td><span className="tag">{s.role}</span></td>
                <td className="muted">{s.lastLogin}</td>
                <td><span className={"tag " + (s.status === "Active" ? "green" : "red")}>{s.status}</span></td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-o btn-sm" onClick={() => { setErr(""); setModal({ ...s, confirm: s.password }); }}>Edit</button>
                    <button className="btn btn-o btn-sm" onClick={() => setStaff((ss) => ss.map((x) => (x.id === s.id ? { ...x, status: x.status === "Active" ? "Inactive" : "Active" } : x)))}>{s.status === "Active" ? "Deactivate" : "Reactivate"}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
        <h3 style={{ fontSize: 20 }}>Kitchen & Service Clock-In / Clock-Out</h3>
        <div className="tw">
          <table className="t">
            <thead><tr><th>Staff</th><th>Role</th><th>Date</th><th>Clock In</th><th>Clock Out</th><th>Status</th></tr></thead>
            <tbody>
              {shifts.map((sh) => {
                const on = Boolean(sh.clockedIn && !sh.clockedOut);
                return (
                  <tr key={sh.id}>
                    <td><b>{sh.name}</b></td><td><span className="tag dim">{sh.role}</span></td><td>{sh.date}</td>
                    <td className="mono gold">{sh.clockedIn ?? "—"}</td><td className="mono">{sh.clockedOut ?? "—"}</td>
                    <td><span className={"tag " + (on ? "green" : "dim")}>{on ? "On Shift" : sh.clockedOut ? "Clocked Out" : "Scheduled"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <h3 style={{ fontSize: 20 }}>Login, Logout & Access Log</h3>
          <input value={logQ} onChange={(e) => setLogQ(e.target.value)} placeholder="Filter staff, action, page…" style={{ width: 240 }} />
        </div>
        <div className="tw" style={{ maxHeight: 280, overflowY: "auto" }}>
          <table className="t">
            <thead><tr><th>Date & Time</th><th>Staff</th><th>Action</th><th>Portal / Target Accessed</th></tr></thead>
            <tbody>
              {auditLogs.filter((a) => !logQ || `${a.actor} ${a.action} ${a.target}`.toLowerCase().includes(logQ.toLowerCase())).map((a) => (
                <tr key={a.id}>
                  <td className="mono muted">{a.at}</td><td><b>{a.actor}</b></td>
                  <td><span className={"tag " + (a.action === "Logged In" || a.action === "Clocked In" ? "green" : a.action === "Logged Out" || a.action === "Clocked Out" ? "red" : "dim")}>{a.action}</span></td>
                  <td>{a.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {modal && (
        <Modal title={modal.id ? "Edit Staff" : "New Staff"} onClose={() => setModal(null)}>
          <form onSubmit={save} style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label className="f">Name<input value={modal.name ?? ""} onChange={(e) => setModal({ ...modal, name: e.target.value })} /></label>
              <label className="f">Username<input value={modal.username ?? ""} onChange={(e) => setModal({ ...modal, username: e.target.value })} /></label>
              <label className="f">Email<input type="email" value={modal.email ?? ""} onChange={(e) => setModal({ ...modal, email: e.target.value })} /></label>
              <label className="f">4-Digit PIN<input maxLength={4} value={modal.pin ?? ""} onChange={(e) => setModal({ ...modal, pin: e.target.value.replace(/\D/g, "") })} /></label>
            </div>
            <label className="f">Role<select value={modal.role} onChange={(e) => { const r = e.target.value as StaffMember["role"]; setModal({ ...modal, role: r, perms: { ...ROLE_PERMS[r] } }); }}><option>Administrator</option><option>Kitchen Staff</option><option>Floor Service</option></select></label>
            {!modal.id && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}><label className="f">Password<input type="password" value={modal.password ?? ""} onChange={(e) => setModal({ ...modal, password: e.target.value })} /></label><label className="f">Confirm<input type="password" value={modal.confirm ?? ""} onChange={(e) => setModal({ ...modal, confirm: e.target.value })} /></label></div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 6 }}>{PERMS.map((pm: Perm) => <label key={pm} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, textTransform: "capitalize" }}><input type="checkbox" checked={!!modal.perms?.[pm]} onChange={(e) => setModal({ ...modal, perms: { ...modal.perms!, [pm]: e.target.checked } })} />{pm}</label>)}</div>
            {err && <p style={{ color: "var(--danger)", fontSize: 12.5 }}>{err}</p>}
            <button className="btn btn-g">Save</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function AdminComms({ sender }: { sender: string }) {
  const [ch, setCh] = useState<"customer-admin" | "kitchen-group" | "service-group">("customer-admin");
  const [custId, setCustId] = useState(SEED_CUSTOMERS[0].id);
  const custName = SEED_CUSTOMERS.find((c) => c.id === custId)?.name ?? "Customer";
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <PageHead eyebrow="Private Support & Team Group Chats" title="Alerts & Chats" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(310px,1fr))", gap: 18, alignItems: "start" }}>
        <AlertSender from="Admin" sender={sender} presets={[
          ["Everyone (Customer, Kitchen, Service)", ["Admin", "Kitchen", "Service", "Customer"]],
          ["All Staff (Kitchen & Service)", ["Kitchen", "Service"]],
          ["Customers Only", ["Customer"]],
          ["Kitchen Only", ["Kitchen"]],
          ["Service Only", ["Service"]],
        ]} />
        <div style={{ display: "grid", gap: 10 }}>
          <div className="hscroll">
            <button className={"chip" + (ch === "customer-admin" ? " on" : "")} onClick={() => setCh("customer-admin")}>Private Customer Chat</button>
            <button className={"chip" + (ch === "kitchen-group" ? " on" : "")} onClick={() => setCh("kitchen-group")}>Kitchen Group Chat</button>
            <button className={"chip" + (ch === "service-group" ? " on" : "")} onClick={() => setCh("service-group")}>Service Group Chat</button>
          </div>
          {ch === "customer-admin" && (
            <label className="f">Select Customer (Private 1-on-1 Thread)
              <select value={custId} onChange={(e) => setCustId(e.target.value)}>
                {SEED_CUSTOMERS.slice(0, 15).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}
              </select>
            </label>
          )}
          <ChatBox
            channel={ch}
            meRole="Admin"
            meName={sender}
            meSenderRole="Administrator"
            customerId={ch === "customer-admin" ? custId : undefined}
            title={ch === "customer-admin" ? `Private Chat · ${custName}` : ch === "kitchen-group" ? "Kitchen Staff Group Chat" : "Service Staff Group Chat"}
          />
        </div>
      </div>
    </div>
  );
}

function AdminSettings() {
  const { settings, setSettings, toast } = useApp();
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 640 }}>
      <PageHead eyebrow="Restaurant Configuration" title="Operations Settings" />
      <div className="card" style={{ padding: 22, display: "grid", gap: 14 }}>
        <label className="f">Branch<input value={settings.branch} onChange={(e) => setSettings({ ...settings, branch: e.target.value })} /></label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label className="f">Tax Rate %<input type="number" value={settings.taxRate} onChange={(e) => setSettings({ ...settings, taxRate: +e.target.value })} /></label>
          <label className="f">Dine-In Service Charge %<input type="number" value={settings.serviceRate} onChange={(e) => setSettings({ ...settings, serviceRate: +e.target.value })} /></label>
        </div>
        {([["onlineOrdering", "Accept online orders"], ["busyMode", "Busy mode (+10m prep ETA)"], ["lowStockAlerts", "Low-stock notifications"], ["autoConfirm", "Auto-confirm reservations"], ["statusAlerts", "Send customer order-status alerts"]] as [keyof typeof settings, string][]).map(([k, lb]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{lb}</span>
            <Toggle on={Boolean(settings[k])} label={lb} set={(v) => setSettings((s) => ({ ...s, [k]: v }))} />
          </div>
        ))}
        <button className="btn btn-g btn-sm" style={{ justifySelf: "end" }} onClick={() => toast("Operations settings saved")}>Save Settings</button>
      </div>
    </div>
  );
}
