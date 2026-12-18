import { useEffect, useState } from "react";
import { go, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { MoonLogo } from "../components/MoonLogo";
import { Img, Reveal } from "../components/ui";
import { CATEGORIES, peso, type Category } from "../data";

const HERO = "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=70";
const ROOM = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=70";
const BAR = "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=70";

export function Storefront() {
  const { products, authed } = useApp();
  const [cat, setCat] = useState<Category>("Filipino");
  const enter = () => go(authed ? "/app/home" : "/signin");
  const list = products.filter((p) => p.category === cat && !p.archived).slice(0, 6);
  return (
    <div style={{ background: "var(--bg)" }}>
      <nav style={{ position: "fixed", inset: "0 0 auto 0", zIndex: 50, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", padding: "18px clamp(16px,4vw,48px)", background: "linear-gradient(var(--bg), rgba(10,10,15,.0))" }}>
        <div className="hide-sm" style={{ display: "flex", gap: 28, fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase" }}>
          <a href="#menu" className="muted" onClick={(e) => { e.preventDefault(); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" }); }}>Menu</a>
          <a href="#story" className="muted" onClick={(e) => { e.preventDefault(); document.getElementById("story")?.scrollIntoView({ behavior: "smooth" }); }}>Story</a>
          <a href="#visit" className="muted" onClick={(e) => { e.preventDefault(); document.getElementById("visit")?.scrollIntoView({ behavior: "smooth" }); }}>Visit</a>
        </div>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Top"><MoonLogo s={38} /></button>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn btn-o btn-sm" onClick={enter}>{authed ? "My Account" : "Sign In"}</button>
          <button className="btn btn-g btn-sm hide-sm" onClick={() => go(authed ? "/app/events" : "/signin")}>Reserve</button>
        </div>
      </nav>

      <section style={{ position: "relative", height: "100svh", minHeight: 620, overflow: "hidden" }}>
        <Img src={HERO} alt="Candlelit dining room" h="100%" className="kenburns" />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 30%, rgba(201,168,76,.18), transparent 55%), linear-gradient(180deg, rgba(10,10,15,.55), rgba(10,10,15,.35) 40%, var(--bg))" }} />
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", padding: 20 }}>
          <div className="stagger" style={{ display: "grid", gap: 22, justifyItems: "center" }}>
            <div className="eyebrow">Bonifacio Global City · Est. 2023</div>
            <h1 style={{ fontSize: "clamp(52px,11vw,150px)", lineHeight: .92, fontWeight: 300 }}>The Hungry<br /><em className="shimmer" style={{ fontStyle: "italic" }}>Moon</em></h1>
            <p style={{ maxWidth: 460, color: "var(--cm)", fontSize: 15 }}>Filipino heritage and modern plates, served after dusk under a gilded dome.</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
              <button className="btn btn-g" onClick={enter}>Order Online <Icon n="arrowR" s={16} /></button>
              <button className="btn btn-o" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}>View Menu</button>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)" }} className="float muted"><Icon n="chevD" /></div>
      </section>

      <div style={{ borderBlock: "1px solid var(--line)", overflow: "hidden", padding: "16px 0" }}>
        <div className="marquee serif" style={{ fontSize: 22, color: "var(--cm)", fontStyle: "italic" }}>
          {Array.from({ length: 2 }).map((_, k) => <span key={k}>Adobo sa Gata <b>✦</b> Lunar Wagyu <b>✦</b> Ube Cheesecake <b>✦</b> Kare-Kare <b>✦</b> Eclipse Old Fashioned <b>✦</b> Halo-Halo Royale <b>✦</b> Celestial Sea Bass <b>✦</b> </span>)}
        </div>
      </div>

      <section id="story" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", alignItems: "stretch" }}>
        <Reveal style={{ padding: "clamp(48px,8vw,120px) clamp(24px,6vw,96px)", display: "grid", alignContent: "center", gap: 22 }}>
          <div className="eyebrow">Our Story</div>
          <h2 style={{ fontSize: "clamp(34px,4.5vw,58px)", lineHeight: 1.05, fontWeight: 300 }}>Cooked by<br /><em>moonlight.</em></h2>
          <p className="muted" style={{ maxWidth: 440, fontSize: 15 }}>Chef Ramon Lualhati grew up stirring his grandmother's kare-kare in Pampanga. Today he pairs those recipes with binchotan grills, Davao cacao and island seafood — a menu that changes with each lunar cycle.</p>
          <div style={{ display: "flex", gap: 40, marginTop: 8 }}>
            {[["37", "Dishes"], ["4.8", "Guest rating"], ["3 yrs", "Under the moon"]].map(([a, b]) => <div key={b}><div className="serif gold" style={{ fontSize: 30 }}>{a}</div><div className="muted" style={{ fontSize: 12 }}>{b}</div></div>)}
          </div>
        </Reveal>
        <Img src={ROOM} alt="Dining room" h="100%" style={{ minHeight: 460 }} className="zoom" />
      </section>

      <section id="menu" style={{ padding: "clamp(56px,8vw,110px) clamp(16px,5vw,64px)", background: "var(--s1)" }}>
        <Reveal style={{ textAlign: "center", display: "grid", gap: 14, justifyItems: "center", marginBottom: 36 }}>
          <div className="eyebrow">The Menu</div>
          <h2 style={{ fontSize: "clamp(34px,4.5vw,56px)", fontWeight: 300 }}>Tonight's constellation</h2>
          <div className="hscroll" style={{ marginTop: 10, maxWidth: "100%" }}>
            {CATEGORIES.map((c) => <button key={c} className={"chip" + (c === cat ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}
          </div>
        </Reveal>
        <div key={cat} className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 0, maxWidth: 1100, margin: "0 auto", borderTop: "1px solid var(--line)" }}>
          {list.map((p) => (
            <button key={p.id} onClick={enter} className="menu-row" style={{ display: "flex", gap: 16, alignItems: "center", padding: "20px 12px", borderBottom: "1px solid var(--line)", textAlign: "left" }}>
              <Img src={p.image} alt={p.name} h={64} style={{ width: 64, borderRadius: "50%", flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><span className="serif" style={{ fontSize: 18 }}>{p.name}</span><span className="gold serif">{peso(p.price)}</span></div>
                <p className="muted line-clamp" style={{ fontSize: 12.5 }}>{p.description}</p>
              </div>
            </button>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 36 }}><button className="btn btn-o" onClick={enter}>See full menu & order <Icon n="arrowR" s={15} /></button></div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))" }}>
        <Img src={BAR} alt="Bar" h="100%" style={{ minHeight: 460 }} className="zoom" />
        <Reveal style={{ padding: "clamp(48px,8vw,120px) clamp(24px,6vw,96px)", display: "grid", alignContent: "center", gap: 22 }}>
          <div className="eyebrow">Private Dining</div>
          <h2 style={{ fontSize: "clamp(34px,4.5vw,58px)", lineHeight: 1.05, fontWeight: 300 }}>Gather beneath<br /><em>a full moon.</em></h2>
          <div style={{ display: "grid", gap: 0, borderTop: "1px solid var(--line)" }}>
            {[["Celestial Hall", "2–8 guests"], ["Lunar Terrace", "2–4 guests"], ["Eclipse Suite", "6–12 guests"]].map(([a, b]) => <div key={a} style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid var(--line)" }}><span className="serif" style={{ fontSize: 18 }}>{a}</span><span className="muted">{b}</span></div>)}
          </div>
          <button className="btn btn-g" style={{ justifySelf: "start" }} onClick={() => go(authed ? "/app/events" : "/signin")}>Plan an Event</button>
        </Reveal>
      </section>

      <section id="visit" style={{ padding: "clamp(56px,8vw,100px) clamp(16px,5vw,64px)", background: "var(--s1)", borderTop: "1px solid var(--line)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 36, maxWidth: 1100, margin: "0 auto" }}>
          <Reveal><div className="eyebrow">Address</div><p className="serif" style={{ fontSize: 20, marginTop: 12 }}>26th St. corner 9th Ave,<br />Bonifacio Global City, Taguig</p></Reveal>
          <Reveal><div className="eyebrow">Hours</div><p style={{ marginTop: 12, color: "var(--cm)" }}>Mon–Thu · 5 PM – 11 PM<br />Fri–Sat · 5 PM – 1 AM<br />Sun · 4 PM – 10 PM</p></Reveal>
          <Reveal><div className="eyebrow">Contact</div><p style={{ marginTop: 12, color: "var(--cm)" }}>(02) 8812 6666<br />hello@hungrymoon.ph</p></Reveal>
          <Reveal><div className="eyebrow">Newsletter</div><form onSubmit={(e) => { e.preventDefault(); (e.currentTarget.elements[0] as HTMLInputElement).value = ""; alert("Subscribed — welcome to the Moon Letter."); }} style={{ display: "flex", gap: 8, marginTop: 12 }}><input type="email" required placeholder="Email address" aria-label="Email" /><button className="btn btn-g" aria-label="Subscribe"><Icon n="arrowR" s={15} /></button></form></Reveal>
        </div>
      </section>

      <footer style={{ padding: "28px clamp(16px,5vw,64px)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, borderTop: "1px solid var(--line)" }}>
        <MoonLogo s={30} word />
        <span className="muted" style={{ fontSize: 12 }}>© 2026 The Hungry Moon Hospitality Inc.</span>
      </footer>
    </div>
  );
}

function AuthShell({ img, caption, badge, children }: { img: string; caption: string; badge?: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100svh", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", background: "var(--bg)" }}>
      <div className="hide-sm" style={{ position: "relative", overflow: "hidden", borderRight: "1px solid var(--line)" }}>
        <Img src={img} alt="" h="100%" className="kenburns" />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 25%, rgba(201,168,76,.16), transparent 55%), linear-gradient(110deg, rgba(10,10,15,.25) 20%, var(--bg) 96%)" }} />
        <div className="fade-up" style={{ position: "absolute", left: 36, bottom: 36, display: "grid", gap: 6 }}>
          <div className="eyebrow">The Hungry Moon</div>
          <div className="serif" style={{ fontSize: 24, fontWeight: 300, color: "var(--fg)" }}>{caption}</div>
        </div>
      </div>
      <div style={{ display: "grid", placeItems: "center", padding: "56px 24px", position: "relative", overflow: "hidden", background: "radial-gradient(circle at 50% 15%, rgba(201,168,76,.08), transparent 55%)" }}>
        <div style={{ position: "absolute", width: 420, height: 420, borderRadius: "50%", border: "1px solid rgba(201,168,76,.08)", pointerEvents: "none" }} className="float" />
        <button onClick={() => go("/")} className="btn-t" style={{ position: "absolute", top: 20, left: 20, display: "flex", gap: 6, alignItems: "center" }}><Icon n="arrowL" s={15} /> Return to Site</button>
        {badge && <span className="tag red" style={{ position: "absolute", top: 24, right: 24, display: "flex", gap: 5, alignItems: "center" }}><Icon n="lock" s={11} /> {badge}</span>}
        <div className="card stagger" style={{ width: "min(400px,100%)", padding: "36px 32px", display: "grid", gap: 20, background: "rgba(19,19,32,.78)", backdropFilter: "blur(16px)", boxShadow: "0 30px 70px -25px rgba(0,0,0,.85)" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function PwInput({ label, value, onChange, placeholder, autoComplete }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="f">{label}
      <div style={{ position: "relative" }}>
        <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} style={{ paddingRight: 40 }} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="muted" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", padding: 4 }}>
          <Icon n={show ? "x" : "eye"} s={15} />
        </button>
      </div>
    </label>
  );
}

export function SignIn() {
  const { setAuthed, setGuestTable, toast, customer } = useApp();
  const [mode, setMode] = useState<"email" | "otp" | "qr">("email");
  const [email, setEmail] = useState(customer.email);
  const [pw, setPw] = useState("");
  const [phone, setPhone] = useState("09174826650");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [qrTbl, setQrTbl] = useState("4");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (mode === "email") {
      if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
      if (pw.length < 4) return setErr("Password must be at least 4 characters.");
    } else if (mode === "otp") {
      if (!/^(09|\+639)\d{9}$/.test(phone.replace(/\s/g, ""))) return setErr("Enter valid PH mobile.");
      if (!otpSent) { setOtpSent(true); toast("Demo OTP sent: 123456"); return; }
      if (otp !== "123456") return setErr("Invalid OTP (use 123456).");
    } else {
      if (!/^\d{1,2}$/.test(qrTbl)) return setErr("Enter table 1–14.");
      setGuestTable(qrTbl); toast(`QR Table ${qrTbl} connected (no login required)`); go("/app/menu"); return;
    }
    setBusy(true);
    setTimeout(() => { setAuthed(true); toast("Welcome back, Moonseeker"); go("/app/home"); }, 600);
  };

  return (
    <AuthShell img="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=70" caption="Guest Dining & Loyalty">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><MoonLogo s={44} /><span className="eyebrow">Guest Access</span></div>
      <div><h1 style={{ fontSize: 34, lineHeight: 1.05 }}>Welcome Back</h1><p className="muted" style={{ marginTop: 6, fontSize: 13 }}>Sign in or scan a table QR to dine immediately.</p></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
        {([["email", "Email"], ["otp", "Phone OTP"], ["qr", "Table QR"]] as const).map(([m, lb]) => (
          <button type="button" key={m} className={"chip" + (mode === m ? " on" : "")} style={{ justifyContent: "center" }} onClick={() => { setMode(m); setErr(""); }}>{lb}</button>
        ))}
      </div>
      <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
        {mode === "email" && (
          <>
            <label className="f">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
            <PwInput label="Password" value={pw} onChange={setPw} placeholder="4+ characters" autoComplete="current-password" />
          </>
        )}
        {mode === "otp" && (
          <>
            <label className="f">PH Mobile<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09XXXXXXXXX" /></label>
            {otpSent && <label className="f">6-Digit OTP (123456)<input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} placeholder="123456" /></label>}
          </>
        )}
        {mode === "qr" && (
          <label className="f">Table Number (1–14)<input type="number" min={1} max={14} value={qrTbl} onChange={(e) => setQrTbl(e.target.value)} /></label>
        )}
        {err && <p style={{ color: "var(--danger)", fontSize: 12.5 }}>{err}</p>}
        <button className="btn btn-g" style={{ marginTop: 4 }} disabled={busy}>
          {busy ? <Icon n="refresh" s={15} className="spin" /> : null}
          {mode === "qr" ? `Order at Table ${qrTbl}` : mode === "otp" && !otpSent ? "Send OTP" : busy ? "Signing in" : "Sign In"}
        </button>
      </form>
    </AuthShell>
  );
}

const PORTALS = {
  admin: { eyebrow: "Executive Operations", title: "Admin Sign In", caption: "Menu, Inventory & Analytics", img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=70", dest: "/ops/admin", allow: ["Administrator"] },
  kitchen: { eyebrow: "Kitchen Display System", title: "Kitchen Sign In", caption: "Live Pass & 86'd Sync", img: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1400&q=70", dest: "/ops/kitchen", allow: ["Kitchen Staff", "Administrator"] },
  service: { eyebrow: "Dining Room Floor", title: "Service Sign In", caption: "Tables & Counter Settlement", img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=70", dest: "/ops/service", allow: ["Floor Service", "Administrator"] },
} as const;

export function PortalLogin({ portal }: { portal: keyof typeof PORTALS }) {
  const { staff, setStaffUser, recordStaffLogin, toast } = useApp();
  const cfg = PORTALS[portal];
  const [authMode, setAuthMode] = useState<"pw" | "pin">(portal === "admin" ? "pw" : "pin");
  const [u, setU] = useState(""); const [pw, setPw] = useState(""); const [pin, setPin] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAuthMode(portal === "admin" ? "pw" : "pin");
    setU(""); setPw(""); setPin(""); setErr(""); setBusy(false);
  }, [portal]);

  const finish = (s: typeof staff[0]) => {
    if (s.status !== "Active") return setErr("Account deactivated. Contact administrator.");
    if (!(cfg.allow as readonly string[]).includes(s.role)) return setErr(`Role "${s.role}" cannot access this portal.`);
    setBusy(true); setErr("");
    setTimeout(() => { setStaffUser(s.id); recordStaffLogin(s.id, portal); toast(`Signed in · ${s.name}`); go(cfg.dest); }, 500);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === "pin") {
      const s = staff.find((x) => String(x.pin ?? "").trim() === pin.trim());
      if (!s) return setErr("Invalid 4-digit PIN.");
      return finish(s);
    }
    const ident = u.trim().toLowerCase();
    const s = staff.find((x) => x.username.toLowerCase() === ident || x.email.toLowerCase() === ident);
    if (!s || s.password !== pw.trim()) return setErr("Invalid username or password.");
    finish(s);
  };

  return (
    <AuthShell img={cfg.img} caption={cfg.caption} badge="Restricted">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><MoonLogo s={44} /><span className="eyebrow">{cfg.eyebrow}</span></div>
      <div><h1 style={{ fontSize: 34, lineHeight: 1.05 }}>{cfg.title}</h1><p className="muted" style={{ marginTop: 6, fontSize: 13 }}>Authorized personnel only.</p></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        <button type="button" className={"chip" + (authMode === "pin" ? " on" : "")} style={{ justifyContent: "center" }} onClick={() => { setAuthMode("pin"); setErr(""); }}>Fast PIN</button>
        <button type="button" className={"chip" + (authMode === "pw" ? " on" : "")} style={{ justifyContent: "center" }} onClick={() => { setAuthMode("pw"); setErr(""); }}>Password</button>
      </div>
      <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
        {authMode === "pin" ? (
          <>
            <label className="f">4-Digit Staff PIN<input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setErr(""); }} placeholder="••••" style={{ textAlign: "center", letterSpacing: "0.4em", fontSize: 20 }} /></label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "←"].map((k) => (
                <button type="button" key={k} className="btn btn-o btn-sm" onClick={() => setPin((p) => k === "Clear" ? "" : k === "←" ? p.slice(0, -1) : p.length < 4 ? p + k : p)}>{k}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            <label className="f">Username<input value={u} onChange={(e) => { setU(e.target.value); setErr(""); }} autoComplete="username" /></label>
            <PwInput label="Password" value={pw} onChange={(v) => { setPw(v); setErr(""); }} autoComplete="current-password" />
          </>
        )}
        {err && <p style={{ color: "var(--danger)", fontSize: 12.5 }}>{err}</p>}
        <button className="btn btn-g" style={{ marginTop: 4 }} disabled={(authMode === "pin" ? pin.length < 4 : !u || !pw) || busy}>{busy ? <Icon n="refresh" s={15} className="spin" /> : null}{busy ? "Verifying" : "Enter Portal"}</button>
      </form>
    </AuthShell>
  );
}
