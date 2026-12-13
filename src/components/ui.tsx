import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icons";
import { FALLBACK_IMG, peso, type MenuItem } from "../data";
import { go, useApp } from "../AppContext";

export function Img({ src, alt, h, className = "", style }: { src: string; alt: string; h?: number | string; className?: string; style?: React.CSSProperties }) {
  const [s, setS] = useState(src); const [ok, setOk] = useState(false);
  useEffect(() => setS(src), [src]);
  return (
    <div className={"img " + className} style={{ height: h, ...style }}>
      <img src={s} alt={alt} loading="lazy" style={{ opacity: ok ? 1 : 0 }} onLoad={() => setOk(true)} onError={() => s !== FALLBACK_IMG && setS(FALLBACK_IMG)} />
    </div>
  );
}
export function Stars({ v, s = 12 }: { v: number; s?: number }) {
  return <span style={{ display: "inline-flex", gap: 1, color: "var(--gold)" }}>{[1, 2, 3, 4, 5].map((i) => <Icon key={i} n="star" s={s} fill={i <= Math.round(v) ? "currentColor" : "none"} />)}</span>;
}
export function Toggle({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} className={"toggle" + (on ? " on" : "")} onClick={() => set(!on)} />;
}
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [onClose]);
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"modal" + (wide ? " wide" : "")} role="dialog" aria-label={title}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontSize: 22 }}>{title}</h3>
          <button className="btn-t" onClick={onClose} aria-label="Close"><Icon n="x" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Toast() {
  const { toastMsg } = useApp();
  return toastMsg ? <div className="toast" role="status" key={toastMsg}><Icon n="check" s={16} className="gold" />{toastMsg}</div> : null;
}
export function Empty({ icon, title, text, action }: { icon: string; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card fade-up" style={{ padding: 48, textAlign: "center", display: "grid", justifyItems: "center", gap: 10 }}>
      <span className="float" style={{ width: 64, height: 64, borderRadius: "50%", border: "1px solid var(--line)", display: "grid", placeItems: "center", color: "var(--gold)" }}><Icon n={icon} s={26} w={1.2} /></span>
      <h3 style={{ fontSize: 22 }}>{title}</h3>
      <p className="muted" style={{ maxWidth: 340 }}>{text}</p>
      {action}
    </div>
  );
}
export function ProductCard({ p }: { p: MenuItem }) {
  const off = !p.available || p.archived;
  return (
    <article className="card hov" style={{ overflow: "hidden", opacity: off ? 0.5 : 1, display: "flex", flexDirection: "column" }}>
      <button disabled={off} onClick={() => go("/app/item/" + p.id)} style={{ textAlign: "left", display: "block" }} aria-label={p.name}>
        <div style={{ position: "relative" }}>
          <Img src={p.image} alt={p.name} h={180} />
          <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 6 }}>
            {off ? <span className="tag red">Sold out</span> : p.bestseller ? <span className="tag">Bestseller</span> : p.chefPick ? <span className="tag">Chef's Pick</span> : null}
          </div>
        </div>
      </button>
      <div style={{ padding: 16, display: "grid", gap: 6, flex: 1 }}>
        <div className="eyebrow" style={{ fontSize: 9.5, color: "var(--muted)" }}>{p.category} · {p.prep} min</div>
        <h4 style={{ fontSize: 18, lineHeight: 1.2 }}>{p.name}</h4>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 6 }}>
          <button onClick={() => go(`/app/item/${p.id}?reviews`)} style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12 }} className="muted" aria-label={`${p.rating} stars, view reviews`}>
            <Icon n="star" s={13} fill="var(--gold)" className="gold" /> {p.rating.toFixed(1)} <span>({p.reviews})</span>
          </button>
          <span className="serif gold" style={{ fontSize: 17 }}>{peso(p.price)}</span>
        </div>
      </div>
    </article>
  );
}
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.classList.add("in"), io.disconnect()), { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return ref;
}
export function Reveal({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const r = useReveal<HTMLDivElement>();
  return <div ref={r} className={"reveal " + className} style={style}>{children}</div>;
}
export function PageHead({ eyebrow, title, right }: { eyebrow: string; title: string; right?: ReactNode }) {
  return (
    <header className="fade-up" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
      <div><div className="eyebrow">{eyebrow}</div><h1 style={{ fontSize: "clamp(30px,4vw,44px)", marginTop: 8, lineHeight: 1.05 }}>{title}</h1></div>
      {right}
    </header>
  );
}
export const ago = (iso: string) => { const m = Math.max(0, (Date.now() - new Date(iso).getTime()) / 60000); return m < 1 ? "just now" : m < 60 ? `${Math.floor(m)}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`; };
export const fmtDate = (iso: string) => new Date(iso).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

export function readImgFile(file: File | undefined, cb: (dataUrl: string) => void) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => typeof r.result === "string" && cb(r.result);
  r.readAsDataURL(file);
}

export function TopBar({ placeholder, search, onSearch, onSubmit, bellCount, bellItems, onBellOpen }: {
  placeholder: string; search: string; onSearch: (v: string) => void; onSubmit?: () => void;
  bellCount: number; bellItems: { id: string; title: string; body: string; at: string; onClick: () => void }[]; onBellOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "sticky", top: 0, zIndex: 25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "12px clamp(16px,3vw,36px)", background: "rgba(10,10,15,.84)", backdropFilter: "blur(14px)", borderBottom: "1px solid var(--line)" }}>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} style={{ position: "relative", flex: "1 1 320px", maxWidth: 460 }}>
        <span className="muted" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", display: "flex" }}><Icon n="search" s={15} /></span>
        <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} style={{ padding: "8px 16px 8px 38px", borderRadius: 999, fontSize: 13, background: "var(--s1)" }} aria-label={placeholder} />
      </form>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <button className="btn btn-o" style={{ padding: 9, position: "relative" }} onClick={() => setOpen(!open)} aria-label="Notifications">
          <Icon n="bell" s={17} />
          {bellCount > 0 && <span className="badge">{bellCount}</span>}
        </button>
        {open && (
          <div className="card fade-in" style={{ position: "absolute", right: 0, top: 46, width: "min(340px, calc(100vw - 32px))", padding: 14, display: "grid", gap: 8, zIndex: 60, boxShadow: "0 20px 50px rgba(0,0,0,.7)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="eyebrow">Notifications</span>
              {onBellOpen && <button className="btn-t" style={{ fontSize: 11.5 }} onClick={() => { setOpen(false); onBellOpen(); }}>View All</button>}
            </div>
            {bellItems.length ? bellItems.slice(0, 5).map((b) => (
              <button key={b.id} onClick={() => { setOpen(false); b.onClick(); }} style={{ textAlign: "left", padding: "8px 10px", borderRadius: 10, background: "var(--s2)", display: "grid", gap: 2 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}><b>{b.title}</b><span className="muted" style={{ fontSize: 10.5 }}>{b.at}</span></div>
                <div className="muted" style={{ fontSize: 11.5 }}>{b.body}</div>
              </button>
            )) : <p className="muted" style={{ fontSize: 12 }}>All caught up.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
