import { useEffect, useMemo, useState } from "react";
import { statusLabel, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { Modal, PageHead, Toggle } from "../components/ui";
import { DAILY, peso, STATIONS, ymd, TODAY, type AlertTarget, type Course, type DMChannel, type Ingredient, type Order, type Station, type Status, type TableT } from "../data";

export type Workspace = "admin" | "kitchen" | "service";
export type KitchenTab = "board" | "avail" | "prep" | "perf" | "comms";
export type ServiceTab = "floor" | "requests" | "runner" | "host" | "comms" | "staff";

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine"; osc.frequency.value = 880; g.gain.value = 0.05;
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.12);
  } catch { /* audio blocked */ }
}

export function AlertBanner({ role }: { role: AlertTarget }) {
  const { systemAlerts, dismissAlert } = useApp();
  const mine = systemAlerts.filter((a) => a.targets.includes(role) && !a.dismissedBy.includes(role));
  if (!mine.length) return null;
  return (
    <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
      {mine.slice(0, 3).map((a) => (
        <div key={a.id} className="card fade-in" style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, borderColor: a.severity === "Emergency" ? "var(--danger)" : a.severity === "Warning" ? "var(--gold)" : "var(--line)", background: a.severity === "Emergency" ? "rgba(232,160,160,.1)" : "var(--gold-d)" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", fontSize: 12.5 }}>
            <span className={"tag " + (a.severity === "Emergency" ? "red" : "")}>{a.severity}</span>
            <b>{a.title}</b>
            <span className="muted">{a.message}</span>
            <span className="mono muted" style={{ fontSize: 11 }}>— {a.from} ({a.at})</span>
          </div>
          <button className="btn-t" onClick={() => dismissAlert(a.id, role)} aria-label="Dismiss"><Icon n="x" s={14} /></button>
        </div>
      ))}
    </div>
  );
}

export function ChatBox({ channel, meRole, meName, meSenderRole, customerId, title }: { channel: DMChannel; meRole: "Customer" | "Admin" | "Kitchen" | "Service"; meName: string; meSenderRole?: string; customerId?: string; title: string }) {
  const { directMessages, sendDM } = useApp();
  const [txt, setTxt] = useState("");
  const list = directMessages.filter((m) => m.channel === channel && (!customerId || m.customerId === customerId));
  return (
    <div className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
      <h3 style={{ fontSize: 19 }}>{title}</h3>
      <div style={{ display: "grid", gap: 8, maxHeight: 260, overflowY: "auto", padding: 10, borderRadius: 10, background: "var(--s2)" }}>
        {list.length ? list.map((m) => {
          const mine = m.from === meRole && m.sender === meName;
          return (
            <div key={m.id} style={{ justifySelf: mine ? "end" : "start", maxWidth: "82%", padding: "8px 12px", borderRadius: 12, background: mine ? "var(--gold-d)" : "var(--s3)", border: "1px solid " + (mine ? "var(--gold)" : "var(--line)") }}>
              <div style={{ fontSize: 10.5 }} className="muted">{m.sender}{m.senderRole ? ` (${m.senderRole})` : ""} · {m.at}</div>
              <div style={{ fontSize: 13 }}>{m.text}</div>
            </div>
          );
        }) : <p className="muted" style={{ fontSize: 12.5 }}>No messages yet.</p>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); sendDM(channel, meRole, meName, txt, { customerId, senderRole: meSenderRole }); setTxt(""); }} style={{ display: "flex", gap: 8 }}>
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Type a message…" />
        <button className="btn btn-g btn-sm"><Icon n="send" s={14} /> Send</button>
      </form>
    </div>
  );
}

export function AlertSender({ from, sender, presets }: { from: "Admin" | "Kitchen" | "Service"; sender: string; presets: [string, AlertTarget[]][] }) {
  const { sendAlert } = useApp();
  const [idx, setIdx] = useState(0);
  const [severity, setSeverity] = useState<"Info" | "Warning" | "Emergency">("Warning");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    sendAlert({ from, sender, targets: presets[idx][1], severity, title: title.trim(), message: message.trim() });
    setTitle(""); setMessage("");
  };

  return (
    <form onSubmit={submit} className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
      <h3 style={{ fontSize: 19 }}>Send Alert / Emergency</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label className="f">Recipient
          <select value={idx} onChange={(e) => setIdx(+e.target.value)}>
            {presets.map(([lb], i) => <option key={lb} value={i}>{lb}</option>)}
          </select>
        </label>
        <label className="f">Severity
          <select value={severity} onChange={(e) => setSeverity(e.target.value as any)}>
            <option>Info</option><option>Warning</option><option>Emergency</option>
          </select>
        </label>
      </div>
      <label className="f">Alert Title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Low Stock / VIP Arrival / Oven Down" required /></label>
      <label className="f">Message<textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Details for recipients…" required /></label>
      <button className="btn btn-g btn-sm" style={{ justifySelf: "end" }}><Icon n="alert" s={14} /> Dispatch Alert</button>
    </form>
  );
}

export function KitchenBoard({ sub, setSub }: { sub: KitchenTab; setSub: (t: KitchenTab) => void }) {
  const {
    orders, setOrders, setOrderStatus, toggleItemStatus, products, updateProduct,
    recipes, setRecipes, deleteRecipe, ingredients, adjustIngredient, addIngredient, deleteIngredient,
    reviews, sendDM, staff, staffUser, shifts, clockIn, clockOut, toast,
  } = useApp();
  const me = staff.find((s) => s.id === staffUser);
  const myShift = shifts.find((s) => s.staffId === me?.id && s.date === ymd(TODAY)) ?? shifts.find((s) => s.staffId === me?.id);
  const isClockedIn = Boolean(myShift?.clockedIn && !myShift?.clockedOut);
  const [station, setStation] = useState<"All" | Station>("All");
  const [muted, setMuted] = useState(false);
  const [warnMin, setWarnMin] = useState(12);
  const [lateMin, setLateMin] = useState(20);
  const [histQ, setHistQ] = useState("");
  const [lastBumped, setLastBumped] = useState<string | null>(null);
  const [chatPeer, setChatPeer] = useState<"kitchen-group" | "kitchen-service">("kitchen-group");

  // Supplies & Recipe CRUD state
  const [supView, setSupView] = useState<"supplies" | "recipes">("supplies");
  const [addSupOpen, setAddSupOpen] = useState(false);
  const [supForm, setSupForm] = useState({ name: "", category: "Produce" as Ingredient["category"], qty: 10, unit: "kg", min: 5, supplier: "Benguet Greens", cost: 150 });
  const [selDish, setSelDish] = useState(products[0]?.id ?? "");
  const curRec = recipes.find((r) => r.productId === selDish);
  const [recItems, setRecItems] = useState(curRec?.items ?? []);
  const [recSteps, setRecSteps] = useState((curRec?.steps ?? []).join("\n"));
  const [recPlating, setRecPlating] = useState(curRec?.platingNotes ?? "");
  const [pdfModal, setPdfModal] = useState(false);

  useEffect(() => {
    const r = recipes.find((x) => x.productId === selDish);
    setRecItems(r?.items ?? []);
    setRecSteps((r?.steps ?? []).join("\n"));
    setRecPlating(r?.platingNotes ?? "");
  }, [selDish, recipes]);

  const recCount = orders.filter((o) => o.status === "received").length;
  useEffect(() => { if (!muted && recCount > 0) beep(); }, [recCount, muted]);

  const filterStation = (o: Order) => station === "All" || station === "Expo" || o.items.some((i) => (i.station ?? "Grill") === station);

  const allDay = useMemo(() => {
    const map: Record<string, number> = {};
    orders.filter((o) => ["received", "accepted", "preparing", "on_hold"].includes(o.status)).forEach((o) => {
      o.items.filter((i) => i.status !== "void" && i.status !== "ready" && i.status !== "served").forEach((i) => {
        if (station === "All" || station === "Expo" || (i.station ?? "Grill") === station) map[i.name] = (map[i.name] ?? 0) + i.qty;
      });
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [orders, station]);

  const cols: [Status[], string, Status | null, string][] = [
    [["received", "accepted", "on_hold"], "New / Hold", "preparing", "Start"],
    [["preparing"], "Preparing", "ready", "Bump Ready"],
    [["ready"], "Ready (Expo)", "served", "Mark Served"],
    [["served", "completed"], "Bumped / Done", null, ""],
  ];

  const bump = (o: Order, next: Status) => { setOrderStatus(o.id, next); setLastBumped(o.id); if (next === "ready" && !muted) beep(); };
  const recall = () => { if (!lastBumped) return; setOrderStatus(lastBumped, "preparing"); toast(`Recalled ${lastBumped}`); setLastBumped(null); };
  const activeCount = orders.filter((o) => ["received", "accepted", "preparing"].includes(o.status)).length;
  const avgPrep = (DAILY.slice(-30).reduce((a, d) => a + d.avgPrepMin, 0) / 30).toFixed(1);
  const dishObj = products.find((p) => p.id === selDish)!;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <AlertBanner role="Kitchen" />
      <PageHead eyebrow={`Station: ${station} · Live Synced`} title={sub === "board" ? "Ticket Board" : sub === "avail" ? "86'd & Stock" : sub === "prep" ? "Supplies & Recipes" : sub === "perf" ? "History & Stats" : "Alerts & Comms"} right={
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <span className="tag green">Online</span>
          {me && (
            <button className={"btn btn-sm " + (isClockedIn ? "btn-o" : "btn-g")} onClick={() => isClockedIn ? clockOut(me.id, me.name, me.role) : clockIn(me.id, me.name, me.role)}>
              <Icon n="clock" s={14} /> {isClockedIn ? `Clock Out (${myShift?.clockedIn})` : "Clock In"}
            </button>
          )}
          <button className={"chip" + (muted ? "" : " on")} onClick={() => setMuted(!muted)}>{muted ? "Sound Off" : "Sound On"}</button>
          <button className="btn btn-o btn-sm" onClick={recall} disabled={!lastBumped}>Recall Last</button>
          <button className="btn btn-g btn-sm" onClick={() => { sendDM("kitchen-service", "Kitchen", me?.name ?? "Kitchen", "RUNNER NEEDED at Expo!"); toast("Runner called"); }}><Icon n="bell" s={14} /> Call Runner</button>
        </div>
      } />

      {sub === "board" && (
        <>
          <div className="hscroll">{(["All", ...STATIONS] as const).map((s) => <button key={s} className={"chip" + (station === s ? " on" : "")} onClick={() => setStation(s)}>{s}</button>)}</div>
          <div className="card" style={{ padding: "10px 14px", display: "flex", gap: 10, alignItems: "center", overflowX: "auto" }}>
            <span className="eyebrow" style={{ flexShrink: 0 }}>All-Day</span>
            {allDay.length ? allDay.map(([name, qty]) => <span key={name} className="tag" style={{ flexShrink: 0 }}>{name} ×{qty}</span>) : <span className="muted" style={{ fontSize: 12 }}>Queue clear</span>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 12, alignItems: "start" }}>
            {cols.map(([sts, title, next, actLabel]) => {
              const list = orders.filter((o) => sts.includes(o.status) && filterStation(o)).slice(0, sts.includes("completed") ? 6 : 25);
              return (
                <div key={title} className="card" style={{ padding: 12, display: "grid", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="eyebrow">{title}</span><span className="tag">{list.length}</span></div>
                  {list.map((o) => {
                    const mins = Math.max(1, Math.round((Date.now() - new Date(o.createdAt).getTime()) / 60000));
                    const urg = o.rush || mins >= lateMin ? "red" : mins >= warnMin ? "" : "green";
                    const itemsShown = o.items.filter((i) => i.status !== "void" && (station === "All" || station === "Expo" || (i.station ?? "Grill") === station));
                    return (
                      <div key={o.id} className="card" style={{ padding: 12, background: "var(--s2)", display: "grid", gap: 8, borderColor: o.rush || mins >= lateMin ? "var(--danger)" : o.status === "on_hold" ? "var(--gold)" : "var(--line)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono gold">{o.id}</span><span className={"tag " + urg}>{o.status === "on_hold" ? "HOLD · " : o.rush ? "RUSH · " : ""}{mins}m</span></div>
                        <div style={{ fontSize: 12 }}><b>{o.customerName}</b> · {o.fulfillment.type}{o.fulfillment.table ? ` · T${o.fulfillment.table}` : ""}</div>
                        <div style={{ display: "grid", gap: 4 }}>
                          {itemsShown.map((it, idx) => (
                            <button key={idx} onClick={() => toggleItemStatus(o.id, idx)} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, textAlign: "left", padding: "3px 6px", borderRadius: 6, background: it.status === "ready" || it.status === "served" ? "rgba(143,207,166,.1)" : "transparent", textDecoration: it.status === "ready" ? "line-through" : "none" }}>
                              <span>{it.qty}× {it.name}</span><span className="muted" style={{ fontSize: 10 }}>{it.course ?? "Main"}</span>
                            </button>
                          ))}
                        </div>
                        {o.items.some((i) => i.allergens?.length) && <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{[...new Set(o.items.flatMap((i) => i.allergens ?? []))].map((a) => <span key={a} className="tag red" style={{ fontSize: 9 }}>Allergen: {a}</span>)}</div>}
                        {o.note && <div style={{ fontSize: 11.5, color: "var(--gold-l)" }}>Note: {o.note}</div>}
                        <div style={{ display: "flex", gap: 4 }}>
                          {next && <button className="btn btn-g btn-sm" style={{ flex: 1 }} onClick={() => bump(o, next)}>{actLabel}</button>}
                          {o.status !== "completed" && o.status !== "served" && (
                            <>
                              <button className="btn btn-o btn-sm" onClick={() => setOrderStatus(o.id, o.status === "on_hold" ? "preparing" : "on_hold")}>{o.status === "on_hold" ? "Fire" : "Hold"}</button>
                              <button className="btn btn-o btn-sm" onClick={() => setOrders((os) => os.map((x) => x.id === o.id ? { ...x, rush: !x.rush } : x))}>!</button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </>
      )}

      {sub === "avail" && (
        <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12 }}>
          {products.filter((p) => !p.archived).map((p) => (
            <div key={p.id} className="card" style={{ padding: 14, display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><div style={{ fontWeight: 500 }}>{p.name}</div><div className="muted" style={{ fontSize: 11.5 }}>{p.station} · {p.category}</div></div>
                <Toggle on={p.available} label={p.name} set={(v) => { updateProduct(p.id, { available: v }); toast(`${p.name} ${v ? "Available" : "86'd"}`); }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === "prep" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div className="hscroll">
              <button className={"chip" + (supView === "supplies" ? " on" : "")} onClick={() => setSupView("supplies")}>Kitchen Supplies ({ingredients.length})</button>
              <button className={"chip" + (supView === "recipes" ? " on" : "")} onClick={() => setSupView("recipes")}>Recipes & PDF ({recipes.length})</button>
            </div>
            {supView === "supplies" && <button className="btn btn-g btn-sm" onClick={() => setAddSupOpen(true)}>+ Add Supply</button>}
          </div>

          {supView === "supplies" ? (
            <div className="card tw">
              <table className="t">
                <thead><tr><th>Supply</th><th>Category</th><th>Stock</th><th>Level</th><th>Use / Restock</th><th>Delete</th></tr></thead>
                <tbody>
                  {ingredients.map((i) => {
                    const level = i.qty <= i.min ? ["Low Stock", "red"] : i.qty >= i.min * 2.5 ? ["High Stock", "green"] : ["Optimal", "dim"];
                    return (
                      <tr key={i.id} className={i.qty <= i.min ? "warn" : ""}>
                        <td><b>{i.name}</b><div className="muted" style={{ fontSize: 11 }}>{i.supplier}</div></td>
                        <td>{i.category}</td>
                        <td><b>{i.qty}</b> {i.unit} <span className="muted">(min {i.min})</span></td>
                        <td><span className={"tag " + level[1]}>{level[0]}</span></td>
                        <td>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button className="btn btn-o btn-sm" onClick={() => { adjustIngredient(i.id, i.qty - 1, "Cooked / used in kitchen"); toast(`Used 1 ${i.unit} ${i.name}`); }}>− Used</button>
                            <button className="btn btn-g btn-sm" onClick={() => { adjustIngredient(i.id, i.qty + 5, "Kitchen restock"); toast(`Added +5 ${i.unit} ${i.name}`); }}>+ Restock</button>
                          </div>
                        </td>
                        <td><button className="btn-t" style={{ color: "var(--danger)" }} onClick={() => deleteIngredient(i.id)} aria-label="Delete"><Icon n="trash" s={14} /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ padding: 20, display: "grid", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <label className="f" style={{ minWidth: 260 }}>Select Dish
                  <select value={selDish} onChange={(e) => setSelDish(e.target.value)}>{products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.station})</option>)}</select>
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-o btn-sm" onClick={() => setPdfModal(true)}><Icon n="download" s={14} /> Save as PDF</button>
                  {curRec && <button className="btn btn-o btn-sm" style={{ color: "var(--danger)" }} onClick={() => deleteRecipe(selDish)}>Delete Recipe</button>}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
                <div style={{ maxHeight: 230, overflowY: "auto", display: "grid", gap: 6, padding: 10, background: "var(--s2)", borderRadius: 10 }}>
                  {ingredients.map((ing) => (
                    <label key={ing.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                      <input type="checkbox" checked={recItems.some((d) => d.ingredientId === ing.id)} onChange={() => setRecItems((d) => d.some((x) => x.ingredientId === ing.id) ? d.filter((x) => x.ingredientId !== ing.id) : [...d, { ingredientId: ing.id, qty: 0.1, unit: ing.unit }])} />
                      <span style={{ flex: 1 }}>{ing.name}</span><span className="muted">{ing.qty} {ing.unit}</span>
                    </label>
                  ))}
                </div>
                <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                  {recItems.map((d) => (
                    <div key={d.ingredientId} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ flex: 1, fontSize: 13 }}>{ingredients.find((x) => x.id === d.ingredientId)?.name}</span>
                      <input type="number" step="0.01" value={d.qty} onChange={(e) => setRecItems((ds) => ds.map((x) => x.ingredientId === d.ingredientId ? { ...x, qty: Math.max(0.01, +e.target.value) } : x))} style={{ width: 78, padding: 5 }} />
                      <span className="muted">{d.unit}</span>
                    </div>
                  ))}
                  <label className="f">Cooking Steps (one per line)<textarea rows={3} value={recSteps} onChange={(e) => setRecSteps(e.target.value)} placeholder="1. Sear…&#10;2. Simmer…" /></label>
                  <label className="f">Plating Notes<input value={recPlating} onChange={(e) => setRecPlating(e.target.value)} placeholder="Warm plate, garnish…" /></label>
                  <button className="btn btn-g btn-sm" disabled={!recItems.length} onClick={() => { setRecipes((rs) => [...rs.filter((r) => r.productId !== selDish), { productId: selDish, items: recItems, steps: recSteps.split("\n").filter(Boolean), platingNotes: recPlating, updatedAt: ymd(TODAY) }]); toast(`Recipe saved for ${dishObj.name}`); }}>Save Recipe</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {sub === "perf" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
            <div className="card kpi"><div className="eyebrow">Queue Active</div><div className="v">{activeCount}</div></div>
            <div className="card kpi"><div className="eyebrow">30d Avg Ticket Time</div><div className="v gold">{avgPrep}m</div></div>
            <div className="card kpi"><div className="eyebrow">Warn / Late (min)</div>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                <input type="number" value={warnMin} onChange={(e) => setWarnMin(+e.target.value)} style={{ width: 60, padding: 4 }} />
                <input type="number" value={lateMin} onChange={(e) => setLateMin(+e.target.value)} style={{ width: 60, padding: 4 }} />
              </div>
            </div>
          </div>
          <div className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <h3 style={{ fontSize: 20 }}>Bumped Ticket History</h3>
              <input value={histQ} onChange={(e) => setHistQ(e.target.value)} placeholder="Search HM-ID or customer…" style={{ width: 220 }} />
            </div>
            <div className="tw"><table className="t"><thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Items</th><th>Status</th></tr></thead><tbody>
              {orders.filter((o) => ["served", "completed"].includes(o.status) && (!histQ || o.id.toLowerCase().includes(histQ.toLowerCase()))).slice(0, 15).map((o) => (
                <tr key={o.id}><td className="mono gold">{o.id}</td><td>{o.customerName}</td><td>{o.fulfillment.type}</td><td className="muted">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</td><td><span className="tag green">{statusLabel(o)}</span></td></tr>
              ))}
            </tbody></table></div>
          </div>
          <div className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
            <h3 style={{ fontSize: 20 }}>Customer Dish Ratings & Comments</h3>
            {reviews.slice(0, 8).map((r) => {
              const dish = products.find((p) => p.id === r.productId);
              return (
                <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, fontSize: 13, borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                  <div><b>{dish?.name ?? r.productId}</b> · <span className="gold">{r.rating} ★</span> <span className="muted">by {r.name}</span><div className="muted" style={{ fontSize: 12 }}>“{r.comment}”</div></div>
                  <span className="muted" style={{ fontSize: 11 }}>{r.date}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sub === "comms" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16, alignItems: "start" }}>
          <AlertSender from="Kitchen" sender={me?.name ?? "Kitchen"} presets={[["Admin & Service", ["Admin", "Service"]], ["Admin Only", ["Admin"]], ["Service Only", ["Service"]]]} />
          <div style={{ display: "grid", gap: 10 }}>
            <div className="hscroll">
              <button className={"chip" + (chatPeer === "kitchen-group" ? " on" : "")} onClick={() => setChatPeer("kitchen-group")}>Kitchen Group Chat</button>
              <button className={"chip" + (chatPeer === "kitchen-service" ? " on" : "")} onClick={() => setChatPeer("kitchen-service")}>Kitchen ↔ Service</button>
            </div>
            <ChatBox channel={chatPeer} meRole="Kitchen" meName={me?.name ?? "Kitchen"} meSenderRole={me?.role} title={chatPeer === "kitchen-group" ? "Kitchen Staff Group Chat" : "Kitchen ↔ Service"} />
          </div>
        </div>
      )}

      {addSupOpen && (
        <Modal title="Add Kitchen Supply" onClose={() => setAddSupOpen(false)}>
          <form onSubmit={(e) => { e.preventDefault(); if (!supForm.name.trim()) return; addIngredient(supForm); setAddSupOpen(false); }} style={{ display: "grid", gap: 12 }}>
            <label className="f">Name<input value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} required /></label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <label className="f">Qty<input type="number" step="0.1" value={supForm.qty} onChange={(e) => setSupForm({ ...supForm, qty: +e.target.value })} /></label>
              <label className="f">Unit<input value={supForm.unit} onChange={(e) => setSupForm({ ...supForm, unit: e.target.value })} /></label>
              <label className="f">Min Par<input type="number" step="0.1" value={supForm.min} onChange={(e) => setSupForm({ ...supForm, min: +e.target.value })} /></label>
            </div>
            <label className="f">Supplier<input value={supForm.supplier} onChange={(e) => setSupForm({ ...supForm, supplier: e.target.value })} /></label>
            <button className="btn btn-g">Save Supply</button>
          </form>
        </Modal>
      )}

      {pdfModal && (
        <Modal title={`Recipe PDF · ${dishObj.name}`} onClose={() => setPdfModal(false)}>
          <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
            <div className="eyebrow">The Hungry Moon · Standard Recipe Sheet</div>
            <div className="tag" style={{ justifySelf: "start" }}>{dishObj.station} · {dishObj.prep} min · {dishObj.calories} kcal</div>
            <div><b>Ingredients:</b></div>
            {recItems.map((ri) => <div key={ri.ingredientId}>• {ingredients.find((x) => x.id === ri.ingredientId)?.name}: <b>{ri.qty} {ri.unit}</b></div>)}
            {recSteps.trim() && <><div><b>Preparation:</b></div>{recSteps.split("\n").filter(Boolean).map((s, i) => <div key={i}>{i + 1}. {s}</div>)}</>}
            {recPlating && <div><b>Plating:</b> {recPlating}</div>}
            <button className="btn btn-g btn-sm" onClick={() => { window.print(); toast("Recipe PDF ready to save/print"); }}>Print / Save as PDF</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const TABLE_COLORS: Record<TableT["state"], string> = {
  Available: "green", Reserved: "dim", Seated: "", Ordered: "", "Order Pending": "",
  "Food Ready": "green", "Needs Attention": "red", "Bill Requested": "red", Cleaning: "dim", Occupied: "",
};

export function ServiceFloorplan({ sub }: { sub: ServiceTab; setSub: (t: ServiceTab) => void }) {
  const {
    tables, setTables, orders, setOrders, products, placeOrder, appendItemsToOrder, settleCounter, setOrderStatus,
    voidOrCompItem, serviceRequests, ackRequest, resolveRequest, waitlist, setWaitlist, reservations, setReservations,
    shifts, clockIn, clockOut, sendAlert, staff, staffUser, giftCards, toast,
  } = useApp();

  const me = staff.find((s) => s.id === staffUser);
  const [zone, setZone] = useState("All");
  const [myOnly, setMyOnly] = useState(false);
  const [selId, setSelId] = useState(tables[0]?.id ?? "");
  const [chatPeer, setChatPeer] = useState<"service-group" | "kitchen-service">("service-group");

  const [payOpen, setPayOpen] = useState(false);
  const [splitN, setSplitN] = useState(1);
  const [cashTendered, setCashTendered] = useState("");
  const [posOpen, setPosOpen] = useState(false);
  const [posCourse, setPosCourse] = useState<Course>("Main");
  const [posSeat, setPosSeat] = useState(1);
  const [posQ, setPosQ] = useState("");
  const [pinPrompt, setPinPrompt] = useState<{ idx: number; mode: "void" | "comp" } | null>(null);
  const [mgrPin, setMgrPin] = useState("");
  const [wlForm, setWlForm] = useState({ name: "", phone: "", guests: 2, quoted: 15 });

  const tbl = tables.find((t) => t.id === selId) ?? tables[0];
  const ord: Order | undefined = orders.find((o) => o.id === tbl.orderId) ?? orders.find((o) => o.fulfillment.type === "Dine-In" && o.fulfillment.table === tbl.id && !["completed", "cancelled", "refunded"].includes(o.status));
  const visibleTables = tables.filter((t) => (zone === "All" || t.zone === zone) && (!myOnly || t.server === me?.name));
  const openReqs = serviceRequests.filter((r) => r.status !== "Resolved");
  const readyOrders = orders.filter((o) => o.status === "ready");
  const myShift = shifts.find((s) => s.staffId === me?.id) ?? shifts[0] ?? { id: "SH-CUR", staffId: me?.id ?? "", name: me?.name ?? "Staff", role: me?.role ?? "Floor Service", date: new Date().toISOString().slice(0, 10), start: "10:00", end: "22:00", sales: 0, tips: 0 };

  const addDish = (pid: string) => {
    const p = products.find((x) => x.id === pid);
    if (!p || !p.available) return toast("Item 86'd");
    const line = { key: pid, productId: pid, qty: 1, mods: [], modPrice: 0, note: `Seat ${posSeat}`, seat: posSeat, course: posCourse };
    if (ord) appendItemsToOrder(ord.id, [line]);
    else {
      const res = placeOrder({ lines: [line], fulfillment: { type: "Dine-In", table: tbl.id }, method: "Cash", payStatus: "Pay at Counter", isDirect: true, guestName: tbl.guest ?? `Table ${tbl.id}` });
      if (res.ok) toast(`Opened ${res.id} on Table ${tbl.id}`);
    }
  };

  const titles: Record<ServiceTab, string> = { floor: "Floorplan & POS", requests: "Service Requests", runner: "Runner & Expo", host: "Host & Waitlist", comms: "Alerts & Comms", staff: "My Shift" };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <AlertBanner role="Service" />
      <PageHead eyebrow="Floor, Runner & Host" title={titles[sub]} right={<span className="tag green">Live · {openReqs.length} alerts</span>} />

      {sub === "floor" && (
        <>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "space-between" }}>
            <div className="hscroll">{["All", "Celestial Hall", "Lunar Terrace", "Eclipse Suite"].map((z) => <button key={z} className={"chip" + (zone === z ? " on" : "")} onClick={() => setZone(z)}>{z}</button>)}</div>
            <button className={"chip" + (myOnly ? " on" : "")} onClick={() => setMyOnly(!myOnly)}>{myOnly ? "My Tables" : "All Tables"}</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 18, alignItems: "start" }}>
            <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(145px,1fr))", gap: 10 }}>
              {visibleTables.map((t) => {
                const mins = t.seatedAt ? Math.max(1, Math.round((Date.now() - new Date(t.seatedAt).getTime()) / 60000)) : null;
                return (
                  <button key={t.id} onClick={() => setSelId(t.id)} className="card hov" style={{ padding: 14, textAlign: "left", display: "grid", gap: 6, borderColor: t.id === tbl.id ? "var(--gold)" : "var(--line)", background: t.id === tbl.id ? "var(--gold-d)" : "var(--s1)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span className="serif" style={{ fontSize: 21 }}>T{t.id}</span><span className="muted" style={{ fontSize: 11 }}>{t.seats}p {mins ? `· ${mins}m` : ""}</span></div>
                    <span className={"tag " + TABLE_COLORS[t.state]} style={{ justifySelf: "start" }}>{t.state}</span>
                    <div className="muted" style={{ fontSize: 11 }}>{t.server ? t.server.split(" ")[0] : t.zone}</div>
                  </button>
                );
              })}
            </div>
            <aside className="card fade-up" style={{ padding: 20, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h3 style={{ fontSize: 24 }}>Table {tbl.id}</h3><span className={"tag " + TABLE_COLORS[tbl.state]}>{tbl.state}</span></div>
              <div className="muted" style={{ fontSize: 12.5 }}>{tbl.zone} · {tbl.seats} seats {tbl.guest ? `· ${tbl.guest}` : ""}</div>
              {ord ? (
                <div className="card" style={{ padding: 12, background: "var(--s2)", display: "grid", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono gold">{ord.id}</span><span className="tag">{statusLabel(ord)}</span></div>
                  {ord.items.map((i, k) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, opacity: i.status === "void" ? .4 : 1 }}>
                      <span>{i.qty}× {i.name} {i.seat ? <span className="muted">S{i.seat}</span> : ""}</span>
                      <div style={{ display: "flex", gap: 4 }}><span>{peso(i.price * i.qty)}</span>{i.status !== "void" && <button className="btn-t" style={{ fontSize: 10 }} onClick={() => setPinPrompt({ idx: k, mode: "void" })}>Void</button>}</div>
                    </div>
                  ))}
                  <div className="divider" />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16 }} className="serif"><span>Total</span><span className="gold">{peso(ord.total)}</span></div>
                </div>
              ) : <p className="muted" style={{ fontSize: 13 }}>No open check on this table.</p>}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <button className="btn btn-g btn-sm" onClick={() => setPosOpen(true)}>POS / Add Items</button>
                <button className="btn btn-o btn-sm" onClick={() => { setTables((ts) => ts.map((x) => x.id === tbl.id ? { ...x, state: "Seated", guest: x.guest ?? "Walk-in", server: me?.name, seatedAt: new Date().toISOString() } : x)); toast("Table seated"); }}>Seat Party</button>
                <button className="btn btn-o btn-sm" disabled={!ord} onClick={() => { if (ord) { setOrders((os) => os.map((x) => (x.id === ord.id ? { ...x, rush: true } : x))); toast("Rush sent"); } }}>Rush Order</button>
                <button className="btn btn-o btn-sm" disabled={!ord} onClick={() => { if (ord) { setOrderStatus(ord.id, "served"); setTables((ts) => ts.map((x) => x.id === tbl.id ? { ...x, state: "Seated" } : x)); } }}>Mark Served</button>
                <button className="btn btn-g btn-sm" disabled={!ord} onClick={() => { setSplitN(1); setCashTendered(String(Math.ceil(ord?.total ?? 0))); setPayOpen(true); }}>Settle Bill</button>
                <button className="btn btn-o btn-sm" onClick={() => { setTables((ts) => ts.map((x) => (x.id === tbl.id ? { id: x.id, seats: x.seats, zone: x.zone, state: x.state === "Cleaning" ? "Available" : "Cleaning" } : x))); }}>{tbl.state === "Cleaning" ? "Mark Clean" : "Close Table"}</button>
              </div>
            </aside>
          </div>
        </>
      )}

      {sub === "requests" && (
        <section className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
          <h3 style={{ fontSize: 20 }}>Guest & Table Requests</h3>
          {serviceRequests.map((r) => (
            <div key={r.id} className="card" style={{ padding: 12, background: "var(--s2)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <div><div><b className="gold">Table {r.tableId}</b> · {r.type}</div>{r.note && <div className="muted" style={{ fontSize: 12 }}>{r.note}</div>}<div className="muted" style={{ fontSize: 11 }}>{r.status}{r.by ? ` · ${r.by}` : ""}</div></div>
              <div style={{ display: "flex", gap: 6 }}>{r.status === "Open" && <button className="btn btn-o btn-sm" onClick={() => ackRequest(r.id, me?.name ?? "Service")}>Ack</button>}{r.status !== "Resolved" && <button className="btn btn-g btn-sm" onClick={() => resolveRequest(r.id)}>Resolve</button>}</div>
            </div>
          ))}
        </section>
      )}

      {sub === "runner" && (
        <section className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
          <h3 style={{ fontSize: 20 }}>Runner Mode · Ready at Expo</h3>
          {readyOrders.length ? readyOrders.map((o) => (
            <div key={o.id} className="card" style={{ padding: 12, background: "var(--s2)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><div><span className="mono gold">{o.id}</span> · {o.fulfillment.table ? `Table ${o.fulfillment.table}` : o.fulfillment.type}</div><div className="muted" style={{ fontSize: 12 }}>{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</div></div>
              <button className="btn btn-g btn-sm" onClick={() => setOrderStatus(o.id, "served")}>Mark Served</button>
            </div>
          )) : <p className="muted">No dishes waiting at Expo.</p>}
        </section>
      )}

      {sub === "host" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16 }}>
          <section className="card" style={{ padding: 18, display: "grid", gap: 12 }}>
            <h3 style={{ fontSize: 20 }}>Walk-in Waitlist</h3>
            <form onSubmit={(e) => { e.preventDefault(); if (!wlForm.name.trim()) return; setWaitlist((w) => [{ id: "WL-" + Date.now(), name: wlForm.name, phone: wlForm.phone || "0917-000-0000", guests: wlForm.guests, quotedMin: wlForm.quoted, status: "Waiting", createdAt: new Date().toISOString() }, ...w]); setWlForm({ name: "", phone: "", guests: 2, quoted: 15 }); toast("Added to waitlist"); }} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 70px auto", gap: 8 }}>
              <input value={wlForm.name} onChange={(e) => setWlForm({ ...wlForm, name: e.target.value })} placeholder="Guest name" />
              <input value={wlForm.phone} onChange={(e) => setWlForm({ ...wlForm, phone: e.target.value })} placeholder="Mobile" />
              <input type="number" min={1} max={16} value={wlForm.guests} onChange={(e) => setWlForm({ ...wlForm, guests: +e.target.value })} />
              <button className="btn btn-g btn-sm">Add</button>
            </form>
            {waitlist.map((w) => (
              <div key={w.id} className="card" style={{ padding: 12, background: "var(--s2)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div><div><b>{w.name}</b> · {w.guests} guests · ~{w.quotedMin}m</div><div className="muted" style={{ fontSize: 11.5 }}>{w.phone} · <span className="gold">{w.status}</span></div></div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button className="btn btn-o btn-sm" onClick={() => { setWaitlist((ws) => ws.map((x) => x.id === w.id ? { ...x, status: "Notified" } : x)); toast(`SMS sent to ${w.name}`); }}>Notify</button>
                  <button className="btn btn-g btn-sm" onClick={() => setWaitlist((ws) => ws.map((x) => x.id === w.id ? { ...x, status: "Seated" } : x))}>Seat</button>
                </div>
              </div>
            ))}
          </section>
          <section className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
            <h3 style={{ fontSize: 20 }}>Reserved Tables & Bookings</h3>
            {reservations.slice(0, 10).map((r) => (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12.5, borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                <div><b>{r.name}</b> ({r.guests}p) · {r.table ? `Table ${r.table}` : r.venue}<div className="muted" style={{ fontSize: 11 }}>{r.date} {r.time}</div></div>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span className={"tag " + (r.status === "No-Show" ? "red" : r.status === "Seated" ? "green" : "")}>{r.status}</span>
                  {(r.status === "Confirmed" || r.status === "Pending") && (
                    <>
                      <button className="btn btn-g btn-sm" onClick={() => setReservations((rs) => rs.map((x) => x.id === r.id ? { ...x, status: "Seated" } : x))}>Check In</button>
                      <button className="btn btn-o btn-sm" style={{ color: "var(--danger)" }} onClick={() => {
                        setReservations((rs) => rs.map((x) => x.id === r.id ? { ...x, status: "No-Show" } : x));
                        if (r.table) setTables((ts) => ts.map((t) => t.id === r.table ? { ...t, state: "Available", guest: undefined } : t));
                        sendAlert({ from: "Service", sender: me?.name ?? "Service", targets: ["Admin"], severity: "Warning", title: `Reservation No-Show (${r.id})`, message: `${r.name} (${r.guests}p, ${r.date} ${r.time}) did not show up.${r.table ? ` Table ${r.table} released.` : ""}` });
                      }}>No-Show</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {sub === "comms" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16, alignItems: "start" }}>
          <AlertSender from="Service" sender={me?.name ?? "Service"} presets={[["Admin Only", ["Admin"]], ["Kitchen Only", ["Kitchen"]], ["Admin & Kitchen", ["Admin", "Kitchen"]]]} />
          <div style={{ display: "grid", gap: 10 }}>
            <div className="hscroll">
              <button className={"chip" + (chatPeer === "service-group" ? " on" : "")} onClick={() => setChatPeer("service-group")}>Service Group Chat</button>
              <button className={"chip" + (chatPeer === "kitchen-service" ? " on" : "")} onClick={() => setChatPeer("kitchen-service")}>Service ↔ Kitchen</button>
            </div>
            <ChatBox channel={chatPeer} meRole="Service" meName={me?.name ?? "Service"} meSenderRole={me?.role} title={chatPeer === "service-group" ? "Service Staff Group Chat" : "Service ↔ Kitchen"} />
          </div>
        </div>
      )}

      {sub === "staff" && (
        <section className="card" style={{ padding: 20, display: "grid", gap: 12, maxWidth: 540 }}>
          <h3 style={{ fontSize: 20 }}>My Shift & Attendance</h3>
          <div style={{ fontSize: 13 }}>Sales Today: <b className="gold">{peso(myShift.sales)}</b> · Tips Share: <b className="gold">{peso(myShift.tips)}</b></div>
          <div style={{ fontSize: 12.5 }} className="muted">Date: {myShift.date} · Scheduled: {myShift.start}–{myShift.end}</div>
          <div style={{ display: "flex", gap: 12, fontSize: 13 }}>
            <span>Clock In: <b className="gold">{myShift.clockedIn ?? "—"}</b></span>
            <span>Clock Out: <b className="gold">{myShift.clockedOut ?? "—"}</b></span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-g btn-sm" onClick={() => me && clockIn(me.id, me.name, me.role)}>Clock In</button>
            <button className="btn btn-o btn-sm" onClick={() => me && clockOut(me.id, me.name, me.role)}>Clock Out</button>
          </div>
        </section>
      )}

      {posOpen && (
        <Modal title={`POS · Table ${tbl.id}`} onClose={() => setPosOpen(false)} wide>
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input value={posQ} onChange={(e) => setPosQ(e.target.value)} placeholder="Search menu…" style={{ flex: 1 }} />
              <select value={posCourse} onChange={(e) => setPosCourse(e.target.value as Course)} style={{ width: 120 }}>{["Starter", "Main", "Dessert", "Drink"].map((c) => <option key={c}>{c}</option>)}</select>
              <select value={posSeat} onChange={(e) => setPosSeat(+e.target.value)} style={{ width: 100 }}>{[1, 2, 3, 4, 5, 6].map((s) => <option key={s} value={s}>Seat {s}</option>)}</select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 8, maxHeight: 360, overflowY: "auto" }}>
              {products.filter((p) => !p.archived && (!posQ || p.name.toLowerCase().includes(posQ.toLowerCase()))).map((p) => (
                <button key={p.id} disabled={!p.available} onClick={() => addDish(p.id)} className="card hov" style={{ padding: 10, textAlign: "left", opacity: p.available ? 1 : .4 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                  <div className="gold" style={{ fontSize: 12 }}>{peso(p.price)} {!p.available && "· 86'd"}</div>
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {payOpen && ord && (
        <Modal title={`Settle Bill · ${ord.id}`} onClose={() => setPayOpen(false)}>
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="serif gold" style={{ fontSize: 28 }}>{peso(ord.total)}</div>
              <div style={{ display: "flex", gap: 4 }}>{[1, 2, 3, 4].map((n) => <button key={n} className={"chip" + (splitN === n ? " on" : "")} onClick={() => setSplitN(n)}>{n === 1 ? "Full" : `÷${n}`}</button>)}</div>
            </div>
            {splitN > 1 && <div className="muted" style={{ fontSize: 13 }}>Each guest pays: <b className="gold">{peso(Math.ceil(ord.total / splitN))}</b></div>}
            <label className="f">Cash Tendered<input type="number" value={cashTendered} onChange={(e) => setCashTendered(e.target.value)} /></label>
            {+cashTendered >= ord.total && <div className="tag green" style={{ justifySelf: "start" }}>Change due: {peso(+cashTendered - ord.total)}</div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
              {(["Card", "Cash", "GCash", "Gift Card"] as const).map((m) => (
                <button key={m} className="btn btn-g btn-sm" onClick={() => { if (m === "Gift Card" && !giftCards.some((g) => g.balance >= ord.total)) return toast("No gift card covers full bill"); settleCounter(ord.id, m); setPayOpen(false); }}>{m}</button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {pinPrompt && ord && (
        <Modal title="Manager PIN (1111)" onClose={() => setPinPrompt(null)}>
          <form onSubmit={(e) => { e.preventDefault(); if (mgrPin !== "1111" && mgrPin !== "1112") return toast("Invalid Manager PIN"); voidOrCompItem(ord.id, pinPrompt.idx, pinPrompt.mode); setPinPrompt(null); setMgrPin(""); }} style={{ display: "grid", gap: 12 }}>
            <label className="f">Manager PIN<input type="password" maxLength={4} value={mgrPin} onChange={(e) => setMgrPin(e.target.value)} placeholder="1111" autoFocus /></label>
            <button className="btn btn-g">Confirm</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
