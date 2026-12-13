import { useState, type ReactNode } from "react";
import { go, tierInfo, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { MoonLogo } from "../components/MoonLogo";
import { ago, TopBar } from "../components/ui";
import { AlertBanner } from "../admin/KitchenService";

const SIDE = [["home", "Dashboard", "/app/home"], ["book", "Menu", "/app/menu"], ["receipt", "Orders", "/app/orders"], ["tag", "Promotions", "/app/promos"], ["cal", "Events", "/app/events"], ["user", "Profile", "/app/profile"], ["help", "Help", "/app/help"], ["bag", "Cart", "/app/cart"]];
const BOTTOM = [["home", "Home", "/app/home"], ["book", "Menu", "/app/menu"], ["bag", "Cart", "/app/cart"], ["receipt", "Orders", "/app/orders"], ["user", "Profile", "/app/profile"]];

export function CustomerShell({ route, children }: { route: string; children: ReactNode }) {
  const { cartCount, unread, notifications, setNotifs, loyaltyPoints, customer, setAuthed, authed, guestTable, setGuestTable } = useApp();
  const [search, setSearch] = useState("");
  const t = tierInfo(loyaltyPoints);
  const active = (p: string) => route.startsWith(p) || (p === "/app/menu" && route.startsWith("/app/item")) || (p === "/app/orders" && route.startsWith("/app/track")) || (p === "/app/cart" && route.startsWith("/app/checkout"));
  const badge = (p: string) => (p === "/app/cart" ? cartCount : 0);
  return (
    <div style={{ minHeight: "100svh" }}>
      <aside className="only-lg" style={{ position: "fixed", inset: "0 auto 0 0", width: 256, borderRight: "1px solid var(--line)", background: "var(--s1)", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 16, zIndex: 30 }}>
        <button onClick={() => go("/")} style={{ padding: "0 8px", textAlign: "left" }}><MoonLogo s={36} word /></button>
        {guestTable && (
          <div className="tag" style={{ justifySelf: "start", display: "flex", gap: 8, alignItems: "center" }}>
            QR Dine-In · Table {guestTable}
            <button onClick={() => setGuestTable(null)} aria-label="Clear table"><Icon n="x" s={11} /></button>
          </div>
        )}
        <nav style={{ display: "grid", gap: 2, paddingLeft: 12 }}>
          {SIDE.map(([i, l, p]) => (
            <button key={p} className={"navlink" + (active(p) ? " on" : "")} onClick={() => go(p)}>
              <Icon n={i} s={17} /> {l}
              {badge(p) > 0 && <span className="tag" style={{ marginLeft: "auto" }}>{badge(p)}</span>}
            </button>
          ))}
        </nav>
        <button onClick={() => go("/app/profile")} className="card" style={{ marginTop: "auto", padding: 14, textAlign: "left", background: "linear-gradient(140deg, var(--s2), var(--s3))" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span className="eyebrow">Stardust</span><span className="tag">{t.tier}</span></div>
          <div className="serif" style={{ fontSize: 24, marginTop: 4 }}>{loyaltyPoints.toLocaleString()} <span className="muted" style={{ fontSize: 12 }}>pts</span></div>
          <div style={{ height: 3, background: "var(--bg)", borderRadius: 2, marginTop: 8, overflow: "hidden" }}><div style={{ width: t.pct + "%", height: "100%", background: "var(--gold)", transition: "width 1s" }} /></div>
          <div className="muted" style={{ fontSize: 11, marginTop: 5 }}>{t.next ? `${t.toNext} to ${t.tier === "Silver" ? "Gold" : "Platinum"}` : "Highest tier reached"}</div>
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px" }}>
          <img src={customer.image} alt="" style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", border: "1px solid var(--line)" }} />
          <span style={{ fontSize: 13, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{authed ? customer.name : `Guest · Table ${guestTable}`}</span>
          <button className="btn-t" aria-label="Sign out" onClick={() => { setAuthed(false); setGuestTable(null); go("/"); }}><Icon n="logout" s={16} /></button>
        </div>
      </aside>

      <header className="hide-lg" style={{ position: "sticky", top: 0, zIndex: 35, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "rgba(10,10,15,.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--line)" }}>
        <button onClick={() => go("/app/home")}><MoonLogo s={32} word /></button>
        <div style={{ display: "flex", gap: 4 }}>
          <button className="btn-t" style={{ position: "relative" }} onClick={() => go("/app/alerts")} aria-label="Notifications"><Icon n="bell" />{unread > 0 && <span className="badge">{unread}</span>}</button>
          <button className="btn-t" style={{ position: "relative" }} onClick={() => go("/app/events")} aria-label="Events"><Icon n="cal" /></button>
        </div>
      </header>

      <main style={{ position: "relative", zIndex: 1 }} className="cust-main">
        <div className="only-lg">
          <TopBar
            placeholder="Search dishes, ingredients, promos…"
            search={search}
            onSearch={setSearch}
            onSubmit={() => go("/app/menu?q=" + encodeURIComponent(search))}
            bellCount={unread}
            bellItems={notifications.map((n) => ({
              id: n.id, title: n.title, body: n.body, at: ago(n.at),
              onClick: () => { setNotifs((ns) => ns.map((x) => x.id === n.id ? { ...x, read: true } : x)); go(n.to); },
            }))}
            onBellOpen={() => go("/app/alerts")}
          />
        </div>
        <div key={route.split("?")[0]} className="fade-in" style={{ maxWidth: 1240, margin: "0 auto", padding: "24px clamp(16px,3vw,40px) 120px" }}><AlertBanner role="Customer" />{children}</div>
      </main>

      <nav className="hide-lg" style={{ position: "fixed", inset: "auto 0 0 0", zIndex: 40, display: "grid", gridTemplateColumns: "repeat(5,1fr)", background: "rgba(19,19,32,.94)", backdropFilter: "blur(14px)", borderTop: "1px solid var(--line)", padding: "8px 4px calc(8px + env(safe-area-inset-bottom))" }}>
        {BOTTOM.map(([i, l, p]) => (
          <button key={p} onClick={() => go(p)} style={{ display: "grid", justifyItems: "center", gap: 3, fontSize: 10.5, color: active(p) ? "var(--gold-l)" : "var(--muted)", transition: "color .3s" }}>
            <span style={{ position: "relative" }}><Icon n={i} s={20} />{badge(p) > 0 && <span className="badge">{badge(p)}</span>}</span>{l}
          </button>
        ))}
      </nav>
    </div>
  );
}
