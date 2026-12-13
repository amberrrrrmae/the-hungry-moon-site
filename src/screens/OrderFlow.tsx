import { useEffect, useState } from "react";
import { go, LABELS, STATUS_FLOW, statusLabel, unitPrice, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { Empty, fmtDate, Img, Modal, PageHead, Toggle } from "../components/ui";
import { DELIVERY_ZONES, peso, type Fulfillment, type Order, type PayMethod, type PayStatus } from "../data";

export function Cart() {
  const { cart, product, setQty, setCart, addToCart, checkPromo } = useApp();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const promo = checkPromo(applied, cart);
  const sub = cart.reduce((a, l) => a + unitPrice(product(l.productId), l) * l.qty, 0);
  const disc = promo.ok ? promo.discount : 0;
  const tax = Math.round((sub - disc) * 0.08 * 100) / 100;

  if (!cart.length) {
    return (
      <div>
        <PageHead eyebrow="Your Bag" title="Cart" />
        <Empty icon="bag" title="Your bag is empty" text="Browse tonight's menu and add dishes to begin your order." action={<button className="btn btn-g btn-sm" onClick={() => go("/app/menu")}>Browse Menu</button>} />
      </div>
    );
  }

  return (
    <div>
      <PageHead eyebrow={`${cart.reduce((a, b) => a + b.qty, 0)} items`} title="Your Bag" right={<button className="btn btn-o btn-sm" onClick={() => setCart([])}>Clear Bag</button>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24, alignItems: "start" }}>
        <div className="stagger" style={{ display: "grid", gap: 12 }}>
          {cart.map((l) => {
            const p = product(l.productId);
            if (!p) return null;
            const u = unitPrice(p, l);
            return (
              <div key={l.key} className="card" style={{ padding: 14, display: "flex", gap: 14, alignItems: "center" }}>
                <Img src={p.image} alt={p.name} h={74} style={{ width: 74, borderRadius: 12, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <button onClick={() => go("/app/item/" + p.id)} className="serif" style={{ fontSize: 17, textAlign: "left" }}>{p.name}</button>
                    <span className="serif gold">{peso(u * l.qty)}</span>
                  </div>
                  {l.mods.length > 0 && <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{l.mods.join(" · ")}</div>}
                  {l.note && <div className="muted" style={{ fontSize: 11.5, fontStyle: "italic", marginTop: 2 }}>“{l.note}”</div>}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 999 }}>
                      <button className="btn-t" onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease"><Icon n="minus" s={13} /></button>
                      <span style={{ minWidth: 22, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                      <button className="btn-t" onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase"><Icon n="plus" s={13} /></button>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn-t" onClick={() => addToCart({ productId: l.productId, qty: 1, mods: l.mods, modPrice: l.modPrice, note: l.note })} aria-label="Duplicate"><Icon n="copy" s={14} /></button>
                      <button className="btn-t" style={{ color: "var(--danger)" }} onClick={() => setQty(l.key, 0)} aria-label="Remove"><Icon n="trash" s={15} /></button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="card fade-up" style={{ padding: 22, display: "grid", gap: 16 }}>
          <h3 style={{ fontSize: 22 }}>Order Summary</h3>
          <form onSubmit={(e) => { e.preventDefault(); setApplied(code.trim().toUpperCase()); }} style={{ display: "flex", gap: 8 }}>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code (e.g. NEWMOON20)" aria-label="Promo code" />
            <button className="btn btn-o btn-sm" type="submit">Apply</button>
          </form>
          {applied && <div style={{ fontSize: 12.5, color: promo.ok ? "var(--ok)" : "var(--danger)" }}>{promo.msg}</div>}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["FILIPINO20", "NEWMOON20", "STARDUST10"].map((c) => (
              <button key={c} className="chip" onClick={() => { setCode(c); setApplied(c); }}><span className="mono">{c}</span></button>
            ))}
          </div>
          <div className="divider" />
          <div style={{ display: "grid", gap: 8, fontSize: 13.5 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Subtotal</span><span>{peso(sub)}</span></div>
            {disc > 0 && <div style={{ display: "flex", justifyContent: "space-between", color: "var(--ok)" }}><span>Discount ({applied})</span><span>−{peso(disc)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Estimated tax (8%)</span><span>{peso(tax)}</span></div>
            <div className="divider" />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }} className="serif"><span>Total</span><span className="gold">{peso(sub - disc + tax)}</span></div>
          </div>
          <button className="btn btn-g" onClick={() => go("/app/checkout" + (applied && promo.ok ? "?promo=" + applied : ""))}>Proceed to Checkout <Icon n="arrowR" s={15} /></button>
        </aside>
      </div>
    </div>
  );
}

const SLOTS = ["ASAP (20–30 min)", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM"];

export function Checkout({ query }: { query: string }) {
  const qp = new URLSearchParams(query);
  const isDirect = qp.has("direct");
  const { cart, direct, setDirect, setQty, product, checkPromo, placeOrder, customer, guestTable, loyaltyPoints, giftCards, setGiftCards, settings, toast } = useApp();
  const lines = isDirect && direct ? [direct] : cart;

  const [type, setType] = useState<Fulfillment>(isDirect || guestTable ? "Dine-In" : "Delivery");
  const [visitMode, setVisitMode] = useState<"Walk-In" | "Reservation">("Walk-In");
  const [table, setTable] = useState(guestTable ?? qp.get("table") ?? "4");
  const [time, setTime] = useState(SLOTS[0]);
  const [sched, setSched] = useState(false);
  const [schedAt, setSchedAt] = useState("2026-12-12T19:00");
  const [zoneIdx, setZoneIdx] = useState(0);
  const [address, setAddress] = useState("18 Bonifacio High Street, Taguig");
  const [phone, setPhone] = useState(customer.phone.replace(/\s/g, ""));
  const [landmark, setLandmark] = useState("");
  const [utensils, setUtensils] = useState(true);
  const [tipPct, setTipPct] = useState(5);
  const [usePts, setUsePts] = useState(false);
  const [promoCode, setPromoCode] = useState(qp.get("promo") ?? "");
  const [applied, setApplied] = useState(qp.get("promo") ?? "");
  const [gcCode, setGcCode] = useState("");

  const [method, setMethod] = useState<PayMethod>("GCash");
  const [gcashNo, setGcashNo] = useState("09174826650");
  const [gcashDone, setGcashDone] = useState(false);
  const [cardName, setCardName] = useState(customer.name);
  const [cardNo, setCardNo] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardBrand, setCardBrand] = useState("Visa");
  const [cardDone, setCardDone] = useState(false);
  const [bankRef, setBankRef] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const zone = DELIVERY_ZONES[zoneIdx];
  const promo = checkPromo(applied, lines);
  const sub = lines.reduce((a, l) => a + unitPrice(product(l.productId), l) * l.qty, 0);
  const ptsRedeem = usePts ? Math.min(loyaltyPoints, 300, sub) : 0;
  const disc = (promo.ok ? promo.discount : 0) + ptsRedeem;
  const taxable = Math.max(0, sub - disc);
  const tax = Math.round(taxable * (settings.taxRate / 100) * 100) / 100;
  const serviceCharge = type === "Dine-In" ? Math.round(taxable * (settings.serviceRate / 100) * 100) / 100 : 0;
  const tip = Math.round(sub * (tipPct / 100));
  const fee = type === "Delivery" ? zone.fee : 0;
  const total = taxable + tax + serviceCharge + tip + fee;

  if (!lines.length) {
    return (
      <div>
        <PageHead eyebrow="Checkout" title="No items ready" />
        <Empty icon="bag" title="Nothing to check out" text="Add dishes from the menu first." action={<button className="btn btn-g btn-sm" onClick={() => go("/app/menu")}>Explore Menu</button>} />
      </div>
    );
  }

  const updateLine = (key: string, q: number) => {
    if (isDirect && direct) {
      if (q <= 0) setDirect(null); else setDirect({ ...direct, qty: q });
    } else setQty(key, q);
  };

  const payReady = (): { ok: boolean; status: PayStatus; msg?: string } => {
    if (method === "GCash") {
      if (!/^(09|\+639)\d{9}$/.test(gcashNo.replace(/\s/g, ""))) return { ok: false, status: "Simulated paid", msg: "Enter valid GCash PH mobile." };
      if (!gcashDone) return { ok: false, status: "Simulated paid", msg: "Complete simulated GCash authorization." };
      return { ok: true, status: "Simulated paid" };
    }
    if (method === "Card") {
      if (!cardName.trim() || cardNo.replace(/\s/g, "").length < 12 || cardExp.length < 4 || cardCvv.length < 3) return { ok: false, status: "Simulated paid", msg: "Complete all card fields." };
      if (!cardDone) return { ok: false, status: "Simulated paid", msg: "Authorize simulated card charge." };
      return { ok: true, status: "Simulated paid" };
    }
    if (method === "Bank Transfer") {
      if (bankRef.trim().length < 6) return { ok: false, status: "Pending verification", msg: "Bank reference needs at least 6 characters." };
      return { ok: true, status: "Pending verification" };
    }
    if (method === "Gift Card") {
      const gc = giftCards.find((g) => g.code === gcCode.trim().toUpperCase() && g.active);
      if (!gc) return { ok: false, status: "Paid", msg: "Invalid or inactive gift card code." };
      if (gc.balance < total) return { ok: false, status: "Paid", msg: `Gift card balance (${peso(gc.balance)}) is below order total.` };
      setGiftCards((gs) => gs.map((g) => (g.code === gc.code ? { ...g, balance: +(g.balance - total).toFixed(2) } : g)));
      return { ok: true, status: "Paid" };
    }
    const cs: PayStatus = type === "Delivery" ? "Pay on Delivery" : type === "Dine-In" ? "Pay at Counter" : "Pay on Pickup";
    return { ok: true, status: cs };
  };

  const submit = () => {
    setErr("");
    if (type === "Delivery" && sub < zone.min) return setErr(`${zone.name} requires a minimum subtotal of ${peso(zone.min)}.`);
    const pr = payReady();
    if (!pr.ok) return setErr(pr.msg ?? "Payment incomplete.");
    setBusy(true);
    setTimeout(() => {
      const res = placeOrder({
        lines,
        fulfillment: { type, table: type === "Dine-In" ? table : undefined, time: type === "Pickup" || type === "Take-Out" ? time : undefined, address: type === "Delivery" ? address : undefined, phone: type === "Delivery" ? phone : undefined, landmark: type === "Delivery" ? landmark : undefined, zone: type === "Delivery" ? zone.name : undefined },
        method, payStatus: pr.status, ref: method === "Bank Transfer" ? bankRef.trim() : method === "Gift Card" ? gcCode.trim().toUpperCase() : undefined,
        promo: promo.ok ? applied : undefined, isDirect, utensils, tip, pointsUsed: ptsRedeem, scheduledFor: sched ? schedAt : undefined, feeOverride: fee,
        visitType: type === "Dine-In" ? visitMode : undefined,
      });
      setBusy(false);
      if (!res.ok) return setErr(res.error ?? "Unable to place order.");
      toast(`Order ${res.id} placed`);
      go("/app/track/" + res.id);
    }, 550);
  };

  return (
    <div>
      <PageHead eyebrow={isDirect ? "Direct Dine-In" : "Order Review"} title="Checkout" right={<button className="btn-t" onClick={() => history.back()}>← Back</button>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 18 }}>
          <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 16 }}>
            <h3 style={{ fontSize: 20 }}>1 · Fulfillment</h3>
            {!isDirect && (
              <div className="hscroll">
                {(["Delivery", "Pickup", "Take-Out", "Dine-In"] as Fulfillment[]).map((t) => (
                  <button key={t} className={"chip" + (type === t ? " on" : "")} onClick={() => setType(t)}>{t}</button>
                ))}
              </div>
            )}
            {type === "Dine-In" && (
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ display: "flex", gap: 6 }}>
                  {(["Walk-In", "Reservation"] as const).map((vm) => <button type="button" key={vm} className={"chip" + (visitMode === vm ? " on" : "")} onClick={() => setVisitMode(vm)}>{vm}</button>)}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>Select table or enter number</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["1", "2", "4", "6", "8", "10", "12"].map((n) => <button key={n} className={"chip" + (table === n ? " on" : "")} onClick={() => setTable(n)}>Table {n}</button>)}
                </div>
                <label className="f">Manual table number<input type="number" min={1} max={30} value={table} onChange={(e) => setTable(e.target.value)} /></label>
              </div>
            )}
            {(type === "Pickup" || type === "Take-Out") && (
              <div style={{ display: "grid", gap: 10 }}>
                <div className="muted" style={{ fontSize: 12 }}>Required collection time</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {SLOTS.map((s) => <button key={s} className={"chip" + (time === s ? " on" : "")} onClick={() => setTime(s)}>{s}</button>)}
                </div>
              </div>
            )}
            {type === "Delivery" && (
              <div style={{ display: "grid", gap: 12 }}>
                <label className="f">Delivery Zone
                  <select value={zoneIdx} onChange={(e) => setZoneIdx(+e.target.value)}>
                    {DELIVERY_ZONES.map((z, i) => <option key={z.name} value={i}>{z.name} · Fee {peso(z.fee)} · Min {peso(z.min)} ({z.eta})</option>)}
                  </select>
                </label>
                <label className="f">Street Address<input value={address} onChange={(e) => setAddress(e.target.value)} /></label>
                <label className="f">Philippine Mobile<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09XXXXXXXXX" /></label>
                <label className="f">Landmark / Gate / Drop-off note (optional)<input value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Leave with lobby concierge" /></label>
              </div>
            )}

            <div className="divider" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Schedule for later</span>
              <Toggle on={sched} label="Schedule for later" set={setSched} />
            </div>
            {sched && <label className="f">Scheduled Date & Time<input type="datetime-local" value={schedAt} onChange={(e) => setSchedAt(e.target.value)} /></label>}
            {type !== "Dine-In" && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Include eco-utensils & napkins</span>
                <Toggle on={utensils} label="Utensils" set={setUtensils} />
              </div>
            )}
          </section>

          <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 14 }}>
            <h3 style={{ fontSize: 20 }}>2 · Items</h3>
            {lines.map((l) => {
              const p = product(l.productId);
              if (!p) return null;
              return (
                <div key={l.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 500 }}>{p.name}</div>
                    {l.mods.length > 0 && <div className="muted" style={{ fontSize: 12 }}>{l.mods.join(", ")}</div>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button className="btn-t" onClick={() => updateLine(l.key, l.qty - 1)} aria-label="Minus"><Icon n="minus" s={13} /></button>
                    <span>{l.qty}</span>
                    <button className="btn-t" onClick={() => updateLine(l.key, l.qty + 1)} aria-label="Plus"><Icon n="plus" s={13} /></button>
                    <span className="serif gold" style={{ minWidth: 68, textAlign: "right" }}>{peso(unitPrice(p, l) * l.qty)}</span>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 20 }}>3 · Payment</h3>
              <span className="tag dim">Simulated</span>
            </div>
            <div className="hscroll">
              {(["GCash", "Card", "Bank Transfer", "Gift Card", "Cash"] as PayMethod[]).map((m) => (
                <button key={m} className={"chip" + (method === m ? " on" : "")} onClick={() => { setMethod(m); setErr(""); }}>{m}</button>
              ))}
            </div>
            {method === "GCash" && (
              <div style={{ display: "grid", gap: 10 }}>
                <label className="f">GCash Mobile Number<input value={gcashNo} onChange={(e) => { setGcashNo(e.target.value); setGcashDone(false); }} placeholder="09XXXXXXXXX" /></label>
                <button type="button" className={"btn btn-sm " + (gcashDone ? "btn-o" : "btn-g")} onClick={() => setGcashDone(true)}>
                  <Icon n={gcashDone ? "check" : "wallet"} s={15} /> {gcashDone ? "GCash Authorized (Simulated)" : "Authorize GCash Payment"}
                </button>
              </div>
            )}
            {method === "Card" && (
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ display: "flex", gap: 6 }}>{["Visa", "Mastercard", "JCB"].map((b) => <button key={b} type="button" className={"chip" + (cardBrand === b ? " on" : "")} onClick={() => setCardBrand(b)}>{b}</button>)}</div>
                <label className="f">Cardholder Name<input value={cardName} onChange={(e) => { setCardName(e.target.value); setCardDone(false); }} /></label>
                <label className="f">Card Number<input value={cardNo} maxLength={19} placeholder="4111 2222 3333 4444" onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim(); setCardNo(v); setCardDone(false); }} /></label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <label className="f">Expiry<input value={cardExp} maxLength={5} placeholder="MM/YY" onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); setCardExp(d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d); setCardDone(false); }} /></label>
                  <label className="f">CVV<input value={cardCvv} maxLength={4} placeholder="123" onChange={(e) => { setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4)); setCardDone(false); }} /></label>
                </div>
                <button type="button" className={"btn btn-sm " + (cardDone ? "btn-o" : "btn-g")} onClick={() => setCardDone(true)}>
                  <Icon n={cardDone ? "check" : "card"} s={15} /> {cardDone ? `${cardBrand} Approved (Simulated)` : `Simulate ${cardBrand} Charge`}
                </button>
              </div>
            )}
            {method === "Bank Transfer" && (
              <div style={{ display: "grid", gap: 10 }}>
                <div className="card" style={{ padding: 14, background: "var(--s2)", fontSize: 13 }}>
                  <div className="eyebrow">BPI · The Hungry Moon Inc.</div>
                  <div className="mono" style={{ marginTop: 6 }}>Acct: 1294-8820-31 · Amount: {peso(total)}</div>
                </div>
                <label className="f">Transfer Reference (min 6 chars)<input value={bankRef} onChange={(e) => setBankRef(e.target.value)} placeholder="BPI-904821" /></label>
              </div>
            )}
            {method === "Gift Card" && (
              <label className="f">Gift Card Code (e.g. MOON-GIFT-1000)<input value={gcCode} onChange={(e) => setGcCode(e.target.value)} placeholder="MOON-GIFT-1000" /></label>
            )}
            {method === "Cash" && (
              <p className="muted" style={{ fontSize: 13 }}>Status: <b className="gold">{type === "Delivery" ? "Pay on Delivery" : type === "Dine-In" ? "Pay at Counter" : "Pay on Pickup"}</b>. Marked Paid once settled.</p>
            )}
          </section>
        </div>

        <aside className="card fade-up" style={{ padding: 22, display: "grid", gap: 14 }}>
          <h3 style={{ fontSize: 22 }}>Financial Summary</h3>
          <div style={{ fontSize: 12.5 }} className="muted">
            {type} {type === "Dine-In" ? `· Table ${table}` : type === "Delivery" ? `· ${zone.name}` : `· ${time}`}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); setApplied(promoCode.trim().toUpperCase()); }} style={{ display: "flex", gap: 8 }}>
            <input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="Promo code" aria-label="Promo" />
            <button className="btn btn-o btn-sm" type="submit">Apply</button>
          </form>
          {applied && <div style={{ fontSize: 12, color: promo.ok ? "var(--ok)" : "var(--danger)" }}>{promo.msg}</div>}

          {loyaltyPoints >= 100 && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
              <span>Redeem {Math.min(loyaltyPoints, 300)} Stardust (−{peso(Math.min(loyaltyPoints, 300))})</span>
              <Toggle on={usePts} label="Redeem points" set={setUsePts} />
            </div>
          )}

          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Tip</div>
            <div style={{ display: "flex", gap: 6 }}>{[0, 5, 10, 15].map((t) => <button key={t} className={"chip" + (tipPct === t ? " on" : "")} onClick={() => setTipPct(t)}>{t === 0 ? "None" : `${t}%`}</button>)}</div>
          </div>

          <div className="divider" />
          <div style={{ display: "grid", gap: 8, fontSize: 13.5 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Subtotal</span><span>{peso(sub)}</span></div>
            {disc > 0 && <div style={{ display: "flex", justifyContent: "space-between", color: "var(--ok)" }}><span>Discounts & Points</span><span>−{peso(disc)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Tax ({settings.taxRate}%)</span><span>{peso(tax)}</span></div>
            {serviceCharge > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Service charge ({settings.serviceRate}%)</span><span>{peso(serviceCharge)}</span></div>}
            {tip > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Tip ({tipPct}%)</span><span>{peso(tip)}</span></div>}
            {fee > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Delivery fee</span><span>{peso(fee)}</span></div>}
            <div className="divider" />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20 }} className="serif"><span>Total</span><span className="gold">{peso(total)}</span></div>
          </div>
          {err && <p style={{ color: "var(--danger)", fontSize: 13 }}>{err}</p>}
          <button className="btn btn-g" disabled={busy} onClick={submit}>{busy ? "Placing Order…" : `Place Order · ${peso(total)}`}</button>
        </aside>
      </div>
    </div>
  );
}

export function ReceiptModal({ ord, onClose }: { ord: Order; onClose: () => void }) {
  return (
    <Modal title={`Receipt · ${ord.id}`} onClose={onClose}>
      <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
        <div style={{ textAlign: "center" }}>
          <div className="serif" style={{ fontSize: 20 }}>The Hungry Moon</div>
          <div className="muted" style={{ fontSize: 11.5 }}>26th St. cor 9th Ave, BGC · Digital Receipt</div>
          <div className="mono muted" style={{ fontSize: 11.5 }}>{fmtDate(ord.createdAt)}</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 6 }}>
            <span className="tag">{ord.visitType ?? ord.fulfillment.type}</span>
            {ord.fulfillment.table && <span className="tag dim">Table {ord.fulfillment.table}</span>}
          </div>
        </div>
        <div className="divider" />
        {ord.items.map((i, k) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{i.qty}× {i.name}</span>
            <span>{peso(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="divider" />
        <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Subtotal</span><span>{peso(ord.subtotal)}</span></div>
        {ord.discount > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Discount</span><span>−{peso(ord.discount)}</span></div>}
        <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Tax</span><span>{peso(ord.tax)}</span></div>
        {(ord.serviceCharge ?? 0) > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Service Charge</span><span>{peso(ord.serviceCharge!)}</span></div>}
        {(ord.tip ?? 0) > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Tip</span><span>{peso(ord.tip!)}</span></div>}
        {ord.fee > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Delivery</span><span>{peso(ord.fee)}</span></div>}
        <div className="divider" />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }} className="serif"><span>Total</span><span className="gold">{peso(ord.total)}</span></div>
        <div className="muted" style={{ fontSize: 12 }}>Paid via {ord.payment.method} · {ord.payment.status}</div>
        <button className="btn btn-g btn-sm" onClick={() => window.print()}>Print / Save PDF</button>
      </div>
    </Modal>
  );
}

export function RateOrderModal({ ord, onClose }: { ord: Order; onClose: () => void }) {
  const { addReview } = useApp();
  const [pid, setPid] = useState(ord.items[0]?.productId ?? "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 5) return;
    addReview(pid, rating, comment.trim(), ord.id);
    onClose();
  };
  return (
    <Modal title={`Rate ${ord.id}`} onClose={onClose}>
      <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
        <label className="f">Dish
          <select value={pid} onChange={(e) => setPid(e.target.value)}>
            {ord.items.map((i) => <option key={i.productId} value={i.productId}>{i.name}</option>)}
          </select>
        </label>
        <div>
          <div className="eyebrow" style={{ color: "var(--muted)", marginBottom: 8 }}>Rating</div>
          <div style={{ display: "flex", gap: 6 }}>{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} className="gold"><Icon n="star" s={22} fill={n <= rating ? "currentColor" : "none"} /></button>)}</div>
        </div>
        <label className="f">Comment<textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How did it taste?" required /></label>
        <button className="btn btn-g" disabled={comment.trim().length < 5}>Submit Review</button>
      </form>
    </Modal>
  );
}

export function OrderTracking({ id }: { id: string }) {
  const { orders, setOrderStatus, addServiceRequest, toast } = useApp();
  const ord = orders.find((o) => o.id === id);
  const [sim, setSim] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);

  useEffect(() => {
    if (!sim || !ord || ord.status === "completed" || ord.status === "cancelled" || ord.status === "rejected") return;
    const t = setInterval(() => {
      const idx = STATUS_FLOW.indexOf(ord.status);
      if (idx >= 0 && idx < STATUS_FLOW.length - 1) setOrderStatus(ord.id, STATUS_FLOW[idx + 1]);
      else setSim(false);
    }, 8000);
    return () => clearInterval(t);
  }, [sim, ord, setOrderStatus]);

  if (!ord) return <Empty icon="receipt" title="Order not found" text={`No record for ${id}.`} action={<button className="btn btn-o btn-sm" onClick={() => go("/app/orders")}>Order History</button>} />;

  const labels = LABELS[ord.fulfillment.type];
  const curIdx = STATUS_FLOW.indexOf(ord.status);
  const pct = curIdx < 0 ? 0 : (curIdx / (STATUS_FLOW.length - 1)) * 100;
  const canCancel = ord.status === "received" || ord.status === "accepted";

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <PageHead eyebrow="Live Order Tracking" title={ord.id} right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-o btn-sm" onClick={() => setReceiptOpen(true)}><Icon n="receipt" s={14} /> Receipt</button>
          {ord.status !== "completed" && ord.status !== "cancelled" && ord.status !== "rejected" && (
            <button className={"chip" + (sim ? " on" : "")} onClick={() => setSim(!sim)}><Icon n={sim ? "pause" : "play"} s={13} /> {sim ? "8s Sim On" : "Auto-Advance (8s)"}</button>
          )}
          <button className="btn btn-o btn-sm" onClick={() => go("/app/orders")}>Order History</button>
        </div>
      } />

      <div className="card fade-up" style={{ padding: 24, display: "grid", gap: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div className="eyebrow">Current Stage</div>
            <h2 style={{ fontSize: 28, marginTop: 4 }} className="gold">{statusLabel(ord)}</h2>
            {ord.rejectReason && <div style={{ color: "var(--danger)", fontSize: 13 }}>Reason: {ord.rejectReason}</div>}
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="muted" style={{ fontSize: 12 }}>Estimate</div>
            <div>{ord.scheduledFor ? `Scheduled: ${ord.scheduledFor.replace("T", " ")}` : ord.fulfillment.type === "Delivery" ? "35–45 mins" : ord.fulfillment.time ?? "15–25 mins"}</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 6 }}>
          {labels.map((lb, i) => {
            const done = i <= curIdx;
            const active = i === curIdx && ord.status !== "completed";
            return (
              <div key={lb} style={{ display: "grid", gap: 8, justifyItems: "center", textAlign: "center" }}>
                <div className={active ? "pulse" : ""} style={{ width: 30, height: 30, borderRadius: "50%", display: "grid", placeItems: "center", background: done ? "var(--gold)" : "var(--s3)", color: done ? "var(--bg)" : "var(--muted)", fontSize: 12, fontWeight: 600 }}>
                  {done ? <Icon n="check" s={14} /> : i + 1}
                </div>
                <span style={{ fontSize: 11, color: done ? "var(--fg)" : "var(--muted)" }}>{lb}</span>
              </div>
            );
          })}
        </div>

        {ord.fulfillment.type === "Dine-In" && ord.fulfillment.table && ord.status !== "completed" && ord.status !== "cancelled" && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 10, borderTop: "1px solid var(--line)" }}>
            <button className="btn btn-o btn-sm" onClick={() => addServiceRequest(ord.fulfillment.table!, "Call Waiter", `From ${ord.id}`)}>Call Waiter</button>
            <button className="btn btn-o btn-sm" onClick={() => addServiceRequest(ord.fulfillment.table!, "Water & Cutlery", `From ${ord.id}`)}>Water & Cutlery</button>
            <button className="btn btn-o btn-sm" onClick={() => addServiceRequest(ord.fulfillment.table!, "Request Bill", `From ${ord.id}`)}>Request Bill</button>
            <button className="btn btn-g btn-sm" onClick={() => go("/app/menu")}>+ Add More Items</button>
          </div>
        )}
        {canCancel && (
          <button className="btn btn-o btn-sm" style={{ justifySelf: "start", color: "var(--danger)" }} onClick={() => { setOrderStatus(ord.id, "cancelled"); toast("Order cancelled"); }}>Cancel Order</button>
        )}
      </div>

      {ord.fulfillment.type === "Delivery" && (
        <div className="card fade-up" style={{ padding: 22, display: "grid", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: 20 }}>Courier Route</h3>
            <span className="tag">Simulated GPS</span>
          </div>
          <div style={{ position: "relative", height: 150, borderRadius: 14, background: "radial-gradient(circle at 20% 50%, rgba(201,168,76,.14), transparent 55%), var(--s2)", border: "1px solid var(--line)", overflow: "hidden", padding: 20 }}>
            <div style={{ position: "absolute", left: 36, right: 36, top: "50%", height: 2, background: "var(--line)" }}>
              <div style={{ width: pct + "%", height: "100%", background: "var(--gold)", transition: "width 1s" }} />
            </div>
            <div style={{ position: "absolute", left: 28, top: "50%", transform: "translateY(-50%)", textAlign: "center" }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "var(--gold)", margin: "0 auto" }} />
              <div className="muted" style={{ fontSize: 10, marginTop: 4 }}>Kitchen</div>
            </div>
            <div style={{ position: "absolute", left: `calc(${12 + pct * 0.72}%)`, top: "50%", transform: "translate(-50%,-50%)", transition: "left 1s", background: "var(--gold)", color: "var(--bg)", padding: "6px 10px", borderRadius: 999, display: "flex", gap: 5, alignItems: "center", fontSize: 11, fontWeight: 600 }}>
              <Icon n="truck" s={13} /> Rider
            </div>
            <div style={{ position: "absolute", right: 28, top: "50%", transform: "translateY(-50%)", textAlign: "center" }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid var(--gold)", background: "var(--bg)", margin: "0 auto" }} />
              <div className="muted" style={{ fontSize: 10, marginTop: 4 }}>You</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div><div style={{ fontWeight: 500 }}>Mateo Villanueva · Celestial Courier</div><div className="muted" style={{ fontSize: 12 }}>Plate NQX-402 · 4.9 ★</div></div>
            <button className="btn btn-o btn-sm" onClick={() => toast("Calling rider Mateo (prototype simulation)")}><Icon n="phone" s={14} /> Contact Rider</button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 18 }}>
        <div className="card" style={{ padding: 20, display: "grid", gap: 10 }}>
          <h3 style={{ fontSize: 18 }}>Fulfillment & Payment</h3>
          <div style={{ fontSize: 13 }} className="muted">Type: <b style={{ color: "var(--fg)" }}>{ord.fulfillment.type}</b></div>
          {ord.fulfillment.table && <div style={{ fontSize: 13 }} className="muted">Table {ord.fulfillment.table}</div>}
          {ord.fulfillment.address && <div style={{ fontSize: 13 }} className="muted">{ord.fulfillment.address} · {ord.fulfillment.phone}</div>}
          {ord.fulfillment.landmark && <div style={{ fontSize: 12.5 }} className="muted">Note: {ord.fulfillment.landmark}</div>}
          <div className="divider" />
          <div style={{ fontSize: 13 }}>Payment: {ord.payment.method} · <span className="gold">{ord.payment.status}</span></div>
          {ord.payment.ref && <div className="mono muted" style={{ fontSize: 12 }}>Ref: {ord.payment.ref}</div>}
        </div>
        <div className="card" style={{ padding: 20, display: "grid", gap: 10 }}>
          <h3 style={{ fontSize: 18 }}>Items ({ord.items.length})</h3>
          {ord.items.map((i, k) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
              <span>{i.qty}× {i.name} {i.status ? <span className="tag dim" style={{ marginLeft: 4 }}>{i.status}</span> : null}</span>
              <span>{peso(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="divider" />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17 }} className="serif"><span>Total</span><span className="gold">{peso(ord.total)}</span></div>
          {ord.status === "completed" && !ord.reviewed && <button className="btn btn-g btn-sm" onClick={() => setRateOpen(true)}>Rate Order</button>}
        </div>
      </div>

      {rateOpen && <RateOrderModal ord={ord} onClose={() => setRateOpen(false)} />}
      {receiptOpen && <ReceiptModal ord={ord} onClose={() => setReceiptOpen(false)} />}
    </div>
  );
}

export function OrderHistory() {
  const { orders, customer, addToCart, toast } = useApp();
  const [rateOrd, setRateOrd] = useState<Order | null>(null);
  const [rcpOrd, setRcpOrd] = useState<Order | null>(null);
  const mine = orders.filter((o) => o.customerId === customer.id || o.customerId === "GUEST");

  const reorder = (o: Order) => {
    let n = 0;
    o.items.forEach((i) => { if (addToCart({ productId: i.productId, qty: i.qty, mods: i.mods, modPrice: 0 })) n++; });
    if (n) go("/app/cart"); else toast("Items unavailable to reorder");
  };

  return (
    <div>
      <PageHead eyebrow={`${mine.length} orders · 3-year history`} title="Order History" />
      {mine.length ? (
        <div className="stagger" style={{ display: "grid", gap: 14 }}>
          {mine.map((o) => (
            <article key={o.id} className="card" style={{ padding: 20, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span className="mono gold" style={{ fontWeight: 500 }}>{o.id}</span>
                  <span className="tag">{statusLabel(o)}</span>
                  <span className="tag dim">{o.visitType ?? o.fulfillment.type}</span>
                  {o.fulfillment.table && <span className="muted" style={{ fontSize: 12 }}>Table {o.fulfillment.table}</span>}
                </div>
                <span className="muted" style={{ fontSize: 12 }}>{fmtDate(o.createdAt)}</span>
              </div>
              <div className="muted" style={{ fontSize: 13 }}>{o.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 8, borderTop: "1px solid var(--line)" }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center", fontSize: 13 }}>
                  <span className="serif gold" style={{ fontSize: 18 }}>{peso(o.total)}</span>
                  <span className="muted">{o.payment.method} · {o.payment.status}</span>
                  {o.pointsAwarded ? <span className="tag green">+{o.pointsAwarded} pts</span> : null}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-o btn-sm" onClick={() => setRcpOrd(o)}>Receipt</button>
                  <button className="btn btn-o btn-sm" onClick={() => go("/app/track/" + o.id)}>Open Tracking</button>
                  <button className="btn btn-o btn-sm" onClick={() => reorder(o)}>Reorder</button>
                  {o.status === "completed" && !o.reviewed && <button className="btn btn-g btn-sm" onClick={() => setRateOrd(o)}>Rate Order</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <Empty icon="receipt" title="No orders yet" text="Your past and active orders will appear here." action={<button className="btn btn-g btn-sm" onClick={() => go("/app/menu")}>Explore Menu</button>} />}
      {rateOrd && <RateOrderModal ord={rateOrd} onClose={() => setRateOrd(null)} />}
      {rcpOrd && <ReceiptModal ord={rcpOrd} onClose={() => setRcpOrd(null)} />}
    </div>
  );
}
