import { useState } from "react";
import { go, tierInfo, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { ago, Empty, PageHead, readImgFile, Toggle } from "../components/ui";
import { ChatBox } from "../admin/KitchenService";
import { OCCASIONS, peso, TIMES, VENUES, ymd, type NotifCat } from "../data";

export function Promotions() {
  const { promos, claimed, setClaimed, giftCards, setGiftCards, customer, toast } = useApp();
  const [gcAmt, setGcAmt] = useState(1000);
  const copy = (c: string) => { navigator.clipboard?.writeText(c); toast(`Copied ${c}`); };
  const claim = (id: string, code: string) => {
    if (!claimed.includes(id)) setClaimed((x) => [...x, id]);
    copy(code);
  };
  const buyCard = () => {
    const code = "MOON-GIFT-" + Math.floor(1000 + Math.random() * 9000);
    setGiftCards((gs) => [{ code, balance: gcAmt, initial: gcAmt, owner: customer.name, active: true, purchasedAt: ymd(new Date()) }, ...gs]);
    toast(`Gift card ${code} (${peso(gcAmt)}) added to wallet`);
  };
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <PageHead eyebrow="Rewards & Gift Cards" title="Promotions" />
      <section className="card fade-up" style={{ padding: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, background: "linear-gradient(120deg, var(--s2), var(--s3))" }}>
        <div>
          <div className="eyebrow">Invite a Friend</div>
          <h2 style={{ fontSize: 24, marginTop: 4 }}>Share the Moon · Earn 250 Stardust</h2>
          <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>Friends receive 15% off their first order with your referral code.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="mono gold" style={{ padding: "9px 14px", border: "1px dashed var(--gold)", borderRadius: 8 }}>MOON-ARTEMIS</span>
          <button className="btn btn-g btn-sm" onClick={() => copy("MOON-ARTEMIS")}><Icon n="copy" s={14} /> Copy</button>
        </div>
      </section>

      <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div><div className="eyebrow">Digital Gifting</div><h3 style={{ fontSize: 22 }}>Gift Cards</h3></div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {[500, 1000, 2500].map((v) => <button key={v} className={"chip" + (gcAmt === v ? " on" : "")} onClick={() => setGcAmt(v)}>{peso(v)}</button>)}
            <button className="btn btn-g btn-sm" onClick={buyCard}>Buy Gift Card</button>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 10 }}>
          {giftCards.map((g) => (
            <div key={g.code} className="card" style={{ padding: 14, background: "var(--s2)", display: "grid", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono gold">{g.code}</span><span className="tag green">{peso(g.balance)}</span></div>
              <div className="muted" style={{ fontSize: 12 }}>Holder: {g.owner}</div>
              <button className="btn btn-o btn-sm" onClick={() => copy(g.code)}>Copy Code</button>
            </div>
          ))}
        </div>
      </section>

      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
        {promos.map((p) => {
          const isClaimed = claimed.includes(p.id);
          return (
            <article key={p.id} className="card" style={{ padding: 20, display: "grid", gap: 12, opacity: p.active ? 1 : .55 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="tag">{p.category}</span>
                <span className="serif gold" style={{ fontSize: 18 }}>{p.discount}</span>
              </div>
              <h3 style={{ fontSize: 20 }}>{p.title}</h3>
              <p className="muted" style={{ fontSize: 13 }}>{p.description}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12 }} className="muted">
                <span className="mono">{p.code}</span>
                <span>Until {p.expiry}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-o btn-sm" style={{ flex: 1 }} onClick={() => copy(p.code)}><Icon n="copy" s={13} /> Copy</button>
                <button className={"btn btn-sm " + (isClaimed ? "btn-o" : "btn-g")} style={{ flex: 1 }} disabled={!p.active} onClick={() => claim(p.id, p.code)}>
                  {isClaimed ? "Claimed ✓" : p.active ? "Claim Offer" : "Paused"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

const CATS: ("All" | NotifCat)[] = ["All", "Order", "Promotion", "Reservation", "Reward", "Review", "Account"];
const ICON_MAP: Record<NotifCat, string> = { Order: "receipt", Promotion: "tag", Reservation: "cal", Reward: "gift", Review: "star", Account: "user" };

export function Notifications() {
  const { notifications, setNotifs, unread, toast } = useApp();
  const [cat, setCat] = useState<"All" | NotifCat>("All");
  const list = notifications.filter((n) => cat === "All" || n.cat === cat);
  const open = (id: string, to: string) => {
    setNotifs((ns) => ns.map((x) => (x.id === id ? { ...x, read: true } : x)));
    go(to);
  };
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <PageHead eyebrow={`${unread} unread`} title="Notifications" right={unread > 0 ? <button className="btn btn-o btn-sm" onClick={() => { setNotifs((ns) => ns.map((x) => ({ ...x, read: true }))); toast("All marked read"); }}>Mark All Read</button> : null} />
      <div className="hscroll">{CATS.map((c) => <button key={c} className={"chip" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}</div>
      {list.length ? (
        <div className="stagger" style={{ display: "grid", gap: 10 }}>
          {list.map((n) => (
            <button key={n.id} onClick={() => open(n.id, n.to)} className="card hov" style={{ padding: 16, display: "flex", gap: 14, alignItems: "center", textAlign: "left", borderColor: n.read ? "var(--line)" : "var(--gold)" }}>
              <span style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--gold-d)", color: "var(--gold)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon n={ICON_MAP[n.cat]} s={18} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontWeight: 500 }}>{n.title}</span>
                  {!n.read && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--gold)" }} />}
                  <span className="muted" style={{ fontSize: 11.5, marginLeft: "auto" }}>{ago(n.at)}</span>
                </div>
                <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>{n.body}</p>
              </div>
              <Icon n="chevR" s={16} className="muted" />
            </button>
          ))}
        </div>
      ) : <Empty icon="bell" title="Quiet sky" text="No notifications in this category yet." />}
    </div>
  );
}

export function Profile() {
  const { customer, setCustomer, loyaltyPoints, orders, unread, toast } = useApp();
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(customer);
  const t = tierInfo(loyaltyPoints);
  const orderCount = orders.filter((o) => o.customerId === customer.id).length;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return toast("Enter valid name and email");
    setCustomer(form); setEdit(false); toast("Profile updated");
  };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <PageHead eyebrow="Moonseeker" title="Profile" right={<button className="btn btn-o btn-sm" onClick={() => { setForm(customer); setEdit(!edit); }}>{edit ? "Cancel" : "Edit Profile"}</button>} />

      <div className="card fade-up" style={{ padding: 24, display: "grid", gap: 20 }}>
        {!edit ? (
          <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
            <img src={customer.image} alt={customer.name} style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover", border: "1.5px solid var(--gold)" }} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}><h2 style={{ fontSize: 28 }}>{customer.name}</h2><span className="tag">{t.tier}</span></div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{customer.email} · {customer.phone}</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>Member since {customer.memberSince}</div>
            </div>
          </div>
        ) : (
          <form onSubmit={save} style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
              <label className="f">Full Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="f">Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
              <label className="f">Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
              <label className="f">Upload Photo<input type="file" accept="image/*" onChange={(e) => readImgFile(e.target.files?.[0], (u) => setForm({ ...form, image: u }))} /></label>
            </div>
            <button className="btn btn-g btn-sm" style={{ justifySelf: "end" }}>Save Changes</button>
          </form>
        )}

        <div className="divider" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 16 }}>
          <div><div className="eyebrow">Stardust Balance</div><div className="serif gold" style={{ fontSize: 30 }}>{loyaltyPoints.toLocaleString()}</div><div className="muted" style={{ fontSize: 12 }}>{t.next ? `${t.toNext} pts to ${t.tier === "Silver" ? "Gold" : "Platinum"}` : "Platinum unlocked"}</div></div>
          <div><div className="eyebrow">Orders Placed</div><div className="serif" style={{ fontSize: 30 }}>{orderCount}</div><div className="muted" style={{ fontSize: 12 }}>Across 3 years</div></div>
          <div><div className="eyebrow">Unread Alerts</div><div className="serif" style={{ fontSize: 30 }}>{unread}</div><div className="muted" style={{ fontSize: 12 }}>Inbox status</div></div>
        </div>
        <div style={{ height: 5, background: "var(--bg)", borderRadius: 4, overflow: "hidden" }}><div style={{ width: t.pct + "%", height: "100%", background: "var(--gold)", transition: "width 1s" }} /></div>
      </div>

      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 12 }}>
        {[["receipt", "Order History", "/app/orders"], ["tag", "Promotions", "/app/promos"], ["cal", "Event Reservations", "/app/events"], ["gear", "Account Settings", "/app/settings"], ["help", "Help & Support", "/app/help"]].map(([i, l, p]) => (
          <button key={p} className="card hov" onClick={() => go(p)} style={{ padding: 18, display: "flex", gap: 12, alignItems: "center", textAlign: "left" }}>
            <span className="gold"><Icon n={i} s={18} /></span>
            <span style={{ fontWeight: 500, flex: 1 }}>{l}</span>
            <Icon n="chevR" s={15} className="muted" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function AccountSettings() {
  const { customer, setCustomer, prefs, setPrefs, orders, toast } = useApp();
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [delReq, setDelReq] = useState(false);

  const savePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!curPw || newPw.length < 6) return toast("New password needs at least 6 characters");
    setCurPw(""); setNewPw(""); toast("Password updated (prototype simulation)");
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ customer, orders: orders.filter((o) => o.customerId === customer.id) }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "hungry-moon-data.json"; a.click();
    toast("Exported personal data JSON");
  };

  const toggleAllergy = (a: string) => {
    const cur = customer.allergies ?? [];
    setCustomer({ ...customer, allergies: cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a] });
    toast("Dietary preferences saved");
  };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <PageHead eyebrow="Preferences" title="Account Settings" />
      <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 10 }}>
        <div className="eyebrow">Profile Summary</div>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div><b style={{ fontSize: 17 }} className="serif">{customer.name}</b><div className="muted" style={{ fontSize: 13 }}>{customer.email} · {customer.phone}</div></div>
          <button className="btn btn-o btn-sm" onClick={() => go("/app/profile")}>Edit in Profile</button>
        </div>
      </section>

      <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 14 }}>
        <h3 style={{ fontSize: 20 }}>Password</h3>
        <form onSubmit={savePw} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12, alignItems: "end" }}>
          <label className="f">Current Password<input type="password" value={curPw} onChange={(e) => setCurPw(e.target.value)} /></label>
          <label className="f">New Password<input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} /></label>
          <button className="btn btn-g btn-sm">Update Password</button>
        </form>
      </section>

      <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 14 }}>
        <h3 style={{ fontSize: 20 }}>Notifications & Privacy</h3>
        {([["Order", "Order updates"], ["Promotion", "Promotions & offers"], ["Reservation", "Reservation confirmations"], ["Reward", "Stardust loyalty rewards"], ["Review", "Review reminders"], ["Account", "Account & security"], ["analytics", "Share usage analytics"], ["personalized", "Personalized dish recommendations"]] as [keyof typeof prefs, string][]).map(([k, lb]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0" }}>
            <span>{lb}</span>
            <Toggle on={prefs[k]} label={lb} set={(v) => { setPrefs((p) => ({ ...p, [k]: v })); toast("Settings saved"); }} />
          </div>
        ))}
      </section>

      <section className="card fade-up" style={{ padding: 22, display: "grid", gap: 12 }}>
        <h3 style={{ fontSize: 20 }}>Allergies & Dietary Preferences</h3>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["Shellfish", "Dairy", "Peanuts", "Gluten", "Vegetarian", "Halal"].map((a) => (
            <button key={a} className={"chip" + (customer.allergies?.includes(a) ? " on" : "")} onClick={() => toggleAllergy(a)}>{a}</button>
          ))}
        </div>
      </section>

      <section className="card fade-up" style={{ padding: 22, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, borderColor: "rgba(232,160,160,.3)" }}>
        <div><h3 style={{ fontSize: 18, color: "var(--danger)" }}>Data & Account</h3><p className="muted" style={{ fontSize: 13 }}>Export your 3-year data or request account deletion.</p></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-o btn-sm" onClick={exportData}>Export Data</button>
          <button className="btn btn-o btn-sm" style={{ color: "var(--danger)" }} disabled={delReq} onClick={() => { setDelReq(true); toast("Account deletion request logged"); }}>
            {delReq ? "Request Submitted" : "Request Deletion"}
          </button>
        </div>
      </section>
    </div>
  );
}

export function EventReservation() {
  const { customer, reservations, setReservations, addReservation, toast } = useApp();
  const minDate = ymd(new Date(Date.now() + 86400000));
  const [step, setStep] = useState(1);
  const [date, setDate] = useState(minDate);
  const [time, setTime] = useState(TIMES[2]);
  const [guests, setGuests] = useState(4);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [venue, setVenue] = useState(VENUES[0].name);
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [phone, setPhone] = useState(customer.phone);
  const [requests, setRequests] = useState("");
  const [message, setMessage] = useState("");
  const [doneId, setDoneId] = useState<string | null>(null);

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || !phone.trim()) return toast("Complete contact details");
    const id = addReservation({ date, time, guests, occasion, venue, name, email, phone, requests, message });
    setDoneId(id); setStep(4); toast("Reservation submitted");
  };

  const mine = reservations.filter((r) => r.customerId === customer.id).slice(0, 4);

  return (
    <div style={{ display: "grid", gap: 28 }}>
      <PageHead eyebrow="Private & Evening Dining" title="Event Reservations" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
        {["1. Details", "2. Venue", "3. Contact", "4. Confirmed"].map((lb, i) => (
          <div key={lb} style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid " + (step === i + 1 ? "var(--gold)" : "var(--line)"), background: step === i + 1 ? "var(--gold-d)" : "var(--s1)", fontSize: 12, textAlign: "center", color: step >= i + 1 ? "var(--fg)" : "var(--muted)" }}>{lb}</div>
        ))}
      </div>

      <div className="card fade-up" style={{ padding: 26 }}>
        {step === 1 && (
          <div style={{ display: "grid", gap: 16 }}>
            <h3 style={{ fontSize: 22 }}>Event Details</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
              <label className="f">Future Date<input type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <label className="f">Time (6:00–9:30 PM)<select value={time} onChange={(e) => setTime(e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="f">Guests (1–30)<input type="number" min={1} max={30} value={guests} onChange={(e) => setGuests(Math.max(1, Math.min(30, +e.target.value || 1)))} /></label>
              <label className="f">Occasion<select value={occasion} onChange={(e) => setOccasion(e.target.value)}>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></label>
            </div>
            <button className="btn btn-g" style={{ justifySelf: "end" }} disabled={!date || date < minDate} onClick={() => setStep(2)}>Choose Venue →</button>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "grid", gap: 16 }}>
            <h3 style={{ fontSize: 22 }}>Select Venue</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
              {VENUES.map((v) => (
                <button key={v.name} onClick={() => setVenue(v.name)} className="card hov" style={{ padding: 18, textAlign: "left", borderColor: venue === v.name ? "var(--gold)" : "var(--line)", background: venue === v.name ? "var(--gold-d)" : "var(--s2)", display: "grid", gap: 6 }}>
                  <div className="serif" style={{ fontSize: 20 }}>{v.name}</div>
                  <span className="tag" style={{ justifySelf: "start" }}>{v.min}–{v.max} guests</span>
                  <p className="muted" style={{ fontSize: 12.5 }}>{v.note}</p>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="btn btn-o" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-g" onClick={() => setStep(3)}>Contact Info →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={confirm} style={{ display: "grid", gap: 14 }}>
            <h3 style={{ fontSize: 22 }}>Contact & Requests</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
              <label className="f">Full Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
              <label className="f">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
              <label className="f">Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>
            </div>
            <label className="f">Dietary / Accessibility / Decorations<input value={requests} onChange={(e) => setRequests(e.target.value)} placeholder="Allergies, wheelchair access, table florals" /></label>
            <label className="f">Message<textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Anything else our team should know" /></label>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button type="button" className="btn btn-o" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-g">Confirm Reservation</button>
            </div>
          </form>
        )}

        {step === 4 && (
          <div style={{ display: "grid", gap: 14, textAlign: "center", justifyItems: "center", padding: 12 }}>
            <span style={{ width: 54, height: 54, borderRadius: "50%", background: "var(--gold-d)", color: "var(--gold)", display: "grid", placeItems: "center" }}><Icon n="check" s={24} /></span>
            <div className="eyebrow">Reservation Confirmed</div>
            <h3 className="mono gold" style={{ fontSize: 24 }}>{doneId}</h3>
            <p className="muted">{venue} · {date} at {time} · {guests} guests ({occasion})</p>
            <p className="muted" style={{ fontSize: 12.5 }}>Confirmation sent to {email}</p>
            <button className="btn btn-o btn-sm" onClick={() => { setStep(1); setDoneId(null); }}>Book Another</button>
          </div>
        )}
      </div>

      {mine.length > 0 && (
        <section style={{ display: "grid", gap: 12 }}>
          <h3 style={{ fontSize: 20 }}>Your Reservations</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 }}>
            {mine.map((r) => (
              <div key={r.id} className="card" style={{ padding: 16, display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono gold">{r.id}</span><span className="tag">{r.status}</span></div>
                <div className="serif" style={{ fontSize: 17 }}>{r.venue}</div>
                <div className="muted" style={{ fontSize: 12.5 }}>{r.date} · {r.time} · {r.guests} guests</div>
                {r.status !== "Cancelled" && r.status !== "Completed" && (
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-o btn-sm" onClick={() => { setReservations((rs) => rs.map((x) => (x.id === r.id ? { ...x, guests: x.guests + 1 } : x))); toast("Updated party size +1"); }}>+1 Guest</button>
                    <button className="btn btn-o btn-sm" style={{ color: "var(--danger)" }} onClick={() => { setReservations((rs) => rs.map((x) => (x.id === r.id ? { ...x, status: "Cancelled" } : x))); toast("Reservation cancelled"); }}>Cancel</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const FAQS = [
  ["How do I track my order?", "Open Order History or follow the tracking link immediately after checkout for live 5-stage updates."],
  ["Can I modify an active order?", "Orders can be adjusted before Kitchen marks them Accepted. Message us below or call the host stand."],
  ["How does Stardust loyalty work?", "Earn floor((subtotal - discount) / 100) × 10 Stardust points once a paid order completes. Tiers: Silver, Gold (1,000+), Platinum (2,000+)."],
  ["How do you handle dietary restrictions?", "Note allergies on any dish or reservation. Our kitchen keeps shellfish, nut, and gluten stations clearly flagged."],
  ["How far ahead should I reserve?", "Celestial Hall and Lunar Terrace tables open 30 days ahead; Eclipse Suite private dining recommends 3 days notice."],
  ["What are your operating hours?", "Mon–Thu 5 PM–11 PM, Fri–Sat 5 PM–1 AM, Sun 4 PM–10 PM."],
];

export function HelpSupport() {
  const { customer, toast } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  const [subj, setSubj] = useState("Order Inquiry");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (msg.trim().length < 10) return toast("Please describe your inquiry (min 10 chars)");
    setSent(true); setMsg(""); toast("Message sent");
  };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <PageHead eyebrow="Concierge" title="Help & Support" />
      <ChatBox channel="customer-admin" meRole="Customer" meName={customer.name} customerId={customer.id} title="Private Chat with Admin" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
        {[["phone", "Phone", "(02) 8812 6666", "Call Host Stand"], ["mail", "Email", "hello@hungrymoon.ph", "Copy Address"]].map(([i, t, s, b]) => (
          <div key={t} className="card" style={{ padding: 18, display: "grid", gap: 10 }}>
            <span className="gold"><Icon n={i} s={20} /></span>
            <div><div className="serif" style={{ fontSize: 18 }}>{t}</div><div className="muted" style={{ fontSize: 12.5 }}>{s}</div></div>
            <button className="btn btn-o btn-sm" onClick={() => toast(`${t}: ${s}`)}>{b}</button>
          </div>
        ))}
      </div>

      <section className="card" style={{ padding: 22, display: "grid", gap: 4 }}>
        <h3 style={{ fontSize: 22, marginBottom: 10 }}>Frequently Asked Questions</h3>
        {FAQS.map(([q, a], i) => (
          <div key={q} style={{ borderTop: "1px solid var(--line)" }}>
            <button onClick={() => setOpen(open === i ? null : i)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", textAlign: "left" }} aria-expanded={open === i}>
              <span style={{ fontWeight: 500 }}>{q}</span>
              <Icon n="chevD" s={16} style={{ transform: open === i ? "rotate(180deg)" : "none", transition: "transform .3s" }} />
            </button>
            {open === i && <p className="muted fade-in" style={{ paddingBottom: 14, fontSize: 13.5 }}>{a}</p>}
          </div>
        ))}
      </section>

      <section className="card" style={{ padding: 22, display: "grid", gap: 14 }}>
        <h3 style={{ fontSize: 22 }}>Send a Message</h3>
        {sent ? (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, borderRadius: 10, background: "rgba(143,207,166,.12)", color: "var(--ok)" }}>
            <span>Thanks — your message has been received (prototype).</span>
            <button className="btn btn-o btn-sm" onClick={() => setSent(false)}>New Message</button>
          </div>
        ) : (
          <form onSubmit={send} style={{ display: "grid", gap: 12 }}>
            <label className="f">Subject
              <select value={subj} onChange={(e) => setSubj(e.target.value)}>
                <option>Order Inquiry</option><option>Reservation Change</option><option>Stardust Loyalty</option><option>Dietary & Allergens</option><option>Feedback</option>
              </select>
            </label>
            <label className="f">Message<textarea rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="How can we help?" /></label>
            <button className="btn btn-g btn-sm" style={{ justifySelf: "end" }}><Icon n="send" s={14} /> Send Message</button>
          </form>
        )}
      </section>
    </div>
  );
}
