import { useEffect, useMemo, useRef, useState } from "react";
import { go, useApp } from "../AppContext";
import { Icon } from "../components/Icons";
import { Empty, Img, PageHead, ProductCard, Stars } from "../components/ui";
import { ALLERGENS, CATEGORIES, COMBOS, peso, type MenuPeriod } from "../data";

export function Dashboard() {
  const { products, customer, orders, settings, addToCart, toast, guestTable } = useApp();
  const [cat, setCat] = useState("All");
  const live = products.filter((p) => !p.archived);
  const featured = live.filter((p) => (cat === "All" ? p.featured : p.category === cat)).slice(0, 6);
  const trending = live.filter((p) => p.bestseller || p.chefPick).slice(0, 8);
  const lastOrders = orders.filter((o) => o.customerId === customer.id).slice(0, 3);
  const hr = new Date().getHours();

  const addCombo = (c: typeof COMBOS[0]) => {
    let count = 0;
    c.itemIds.forEach((id) => { if (addToCart({ productId: id, qty: 1, mods: [], modPrice: 0, note: `Combo: ${c.name}` })) count++; });
    if (count) toast(`${c.name} added (${count} items)`);
  };

  return (
    <div style={{ display: "grid", gap: 36 }}>
      <header className="fade-up" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span className="muted" style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12 }}><Icon n="pin" s={13} /> {settings.branch}</span>
            <span className={"tag " + (settings.onlineOrdering ? "green" : "red")}>{settings.onlineOrdering ? "Open Now" : "Closed"}</span>
            {settings.busyMode && <span className="tag red">Busy · +10m ETA</span>}
            {guestTable && <span className="tag">Table {guestTable}</span>}
            <span className="muted" style={{ fontSize: 12 }}>Prep ~15–20m · Delivery ~35m</span>
          </div>
          <h1 style={{ fontSize: "clamp(30px,4vw,46px)", marginTop: 8, lineHeight: 1.05 }}>Good {hr < 12 ? "Morning" : hr < 18 ? "Afternoon" : "Evening"}, <em className="gold">{guestTable ? `Table ${guestTable}` : customer.name.split(" ")[0]}</em></h1>
          <p className="muted" style={{ marginTop: 6 }}>The kitchen is glowing. What shall we bring you tonight?</p>
        </div>
      </header>

      <section className="card fade-up" style={{ position: "relative", overflow: "hidden", minHeight: 250, display: "grid", alignItems: "end" }}>
        <Img src={products[0]?.image ?? ""} alt="" h="100%" className="kenburns" style={{ position: "absolute", inset: 0 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(10,10,15,.95) 30%, rgba(10,10,15,.2))" }} />
        <div style={{ position: "relative", padding: "clamp(24px,4vw,44px)", display: "grid", gap: 12, maxWidth: 520 }}>
          <span className="eyebrow">New Moon Special</span>
          <h2 style={{ fontSize: "clamp(30px,4vw,46px)", lineHeight: 1 }}><span className="shimmer">20% off</span> every Main</h2>
          <p className="muted">Spend ₱500 on mains and apply the code at checkout. Valid until Dec 31.</p>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span className="mono" style={{ border: "1px dashed var(--gold)", padding: "8px 14px", borderRadius: 8, color: "var(--gold-l)" }}>NEWMOON20</span>
            <button className="btn btn-g btn-sm" onClick={() => go("/app/menu?cat=Mains")}>Browse Mains <Icon n="arrowR" s={14} /></button>
          </div>
        </div>
      </section>

      <section style={{ display: "grid", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 style={{ fontSize: 26 }}>Combos & Meal Deals</h2><span className="tag">Curated Sets</span></div>
        <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 14 }}>
          {COMBOS.map((c) => (
            <div key={c.id} className="card hov" style={{ overflow: "hidden", display: "grid" }}>
              <Img src={c.image} alt={c.name} h={130} />
              <div style={{ padding: 16, display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="tag">{c.badge}</span><span className="tag green">Save {peso(c.save)}</span></div>
                <h3 style={{ fontSize: 19 }}>{c.name}</h3>
                <p className="muted" style={{ fontSize: 12.5 }}>{c.description}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 6 }}>
                  <span className="serif gold" style={{ fontSize: 18 }}>{peso(c.price)}</span>
                  <button className="btn btn-g btn-sm" onClick={() => addCombo(c)}>Add Combo</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 28 }}>Featured Tonight</h2>
          <div className="hscroll">{["All", ...CATEGORIES].map((c) => <button key={c} className={"chip" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}</div>
        </div>
        <div key={cat} className="grid-auto stagger">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      {lastOrders.length > 0 && (
        <section style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 style={{ fontSize: 26 }}>Order Again</h2><button className="btn-t" onClick={() => go("/app/orders")}>All Orders →</button></div>
          <div className="hscroll" style={{ gap: 14 }}>
            {lastOrders.map((o) => (
              <div key={o.id} className="card" style={{ minWidth: 270, padding: 16, display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono gold">{o.id}</span><span className="muted" style={{ fontSize: 11.5 }}>{o.fulfillment.type}</span></div>
                <div className="muted line-clamp" style={{ fontSize: 12.5 }}>{o.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="serif">{peso(o.total)}</span>
                  <button className="btn btn-o btn-sm" onClick={() => { o.items.forEach((i) => addToCart({ productId: i.productId, qty: i.qty, mods: i.mods, modPrice: 0 })); go("/app/cart"); }}>Reorder</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section style={{ display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 style={{ fontSize: 28 }}>Trending</h2><button className="btn-t" onClick={() => go("/app/menu")}>View all →</button></div>
        <div className="hscroll stagger" style={{ gap: 16 }}>
          {trending.map((p) => (
            <button key={p.id} onClick={() => go("/app/item/" + p.id)} className="card hov" style={{ minWidth: 260, display: "flex", gap: 12, padding: 10, alignItems: "center", textAlign: "left" }}>
              <Img src={p.image} alt={p.name} h={72} style={{ width: 72, borderRadius: 12, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <span className="tag" style={{ fontSize: 9 }}>{p.bestseller ? "Bestseller" : "Chef's Pick"}</span>
                <div className="serif" style={{ fontSize: 16, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                <div className="gold" style={{ fontSize: 13 }}>{peso(p.price)}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
        {[["cal", "Event Reservation", "Book or catering inquiry", "/app/events"], ["tag", "Promotions & Gift Cards", "Codes, perks & gifting", "/app/promos"], ["receipt", "Order History", "Track and reorder", "/app/orders"], ["help", "Help & Support", "FAQ and concierge", "/app/help"]].map(([i, t, s, p]) => (
          <button key={p} className="card hov" onClick={() => go(p)} style={{ padding: 20, textAlign: "left", display: "grid", gap: 10 }}>
            <span className="gold"><Icon n={i} s={22} w={1.3} /></span>
            <div><div className="serif" style={{ fontSize: 18 }}>{t}</div><div className="muted" style={{ fontSize: 12.5 }}>{s}</div></div>
          </button>
        ))}
      </section>
    </div>
  );
}

const PERIODS: ("All" | MenuPeriod)[] = ["All", "All Day", "Breakfast", "Lunch", "Dinner", "Happy Hour"];
const DIETS = ["Vegetarian", "Vegan", "Gluten-Free", "Spicy", "Halal"];

export function MenuCatalog({ query }: { query: string }) {
  const { products } = useApp();
  const qp = new URLSearchParams(query);
  const [q, setQ] = useState(qp.get("q") ?? "");
  useEffect(() => { const v = qp.get("q"); if (v !== null) setQ(v); }, [query]);
  const [cat, setCat] = useState(qp.get("cat") ?? "All");
  const [period, setPeriod] = useState<"All" | MenuPeriod>("All");
  const [diet, setDiet] = useState<string>("All");
  const [exclAllergens, setExclAllergens] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [sort, setSort] = useState("rec");
  const [showFilters, setShowFilters] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { if (qp.has("focus")) inp.current?.focus(); }, []);
  const live = products.filter((p) => !p.archived);

  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    let l = live.filter((p) =>
      (cat === "All" || p.category === cat) &&
      (period === "All" || (p.menuPeriod ?? "All Day") === period || (p.menuPeriod ?? "All Day") === "All Day") &&
      (diet === "All" || (p.dietary ?? []).includes(diet) || (p.tags ?? []).includes(diet)) &&
      !(p.allergens ?? []).some((a) => exclAllergens.includes(a)) &&
      p.price <= maxPrice &&
      (!s || p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s) || (p.ingredients ?? []).some((i) => i.toLowerCase().includes(s)))
    );
    if (sort === "lo") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "hi") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "rate") l = [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "rec") l = [...l].sort((a, b) => Number(b.available) - Number(a.available) || Number(!!b.bestseller) - Number(!!a.bestseller));
    return l;
  }, [q, cat, period, diet, exclAllergens, maxPrice, sort, products]);

  return (
    <div>
      <PageHead eyebrow={`${list.length} of ${live.length} dishes`} title="The Menu" right={
        <button className={"btn btn-sm " + (showFilters ? "btn-g" : "btn-o")} onClick={() => setShowFilters(!showFilters)}><Icon n="filter" s={14} /> Filters</button>
      } />
      <div style={{ display: "grid", gap: 12, marginBottom: 24 }} className="fade-up">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <span className="muted" style={{ position: "absolute", left: 14, top: 12 }}><Icon n="search" s={17} /></span>
            <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, description or ingredient" style={{ paddingLeft: 42 }} aria-label="Search menu" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ width: 190 }} aria-label="Sort">
            <option value="rec">Recommended</option><option value="lo">Price: Low to High</option><option value="hi">Price: High to Low</option><option value="rate">Top Rated</option>
          </select>
        </div>

        <div className="hscroll">
          {["All", ...CATEGORIES].map((c) => <button key={c} className={"chip" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c} <span style={{ opacity: .6 }}>{c === "All" ? live.length : live.filter((p) => p.category === c).length}</span></button>)}
        </div>

        <div className="hscroll">
          {PERIODS.map((m) => <button key={m} className={"chip" + (period === m ? " on" : "")} onClick={() => setPeriod(m)}>{m === "All" ? "All Hours" : m}</button>)}
        </div>

        {showFilters && (
          <div className="card fade-in" style={{ padding: 16, display: "grid", gap: 12 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Dietary</div>
              <div className="hscroll">{["All", ...DIETS].map((d) => <button key={d} className={"chip" + (diet === d ? " on" : "")} onClick={() => setDiet(d)}>{d}</button>)}</div>
            </div>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Exclude Allergens</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {ALLERGENS.map((a) => {
                  const on = exclAllergens.includes(a);
                  return <button key={a} className={"chip" + (on ? " on" : "")} onClick={() => setExclAllergens((x) => on ? x.filter((k) => k !== a) : [...x, a])}>No {a}</button>;
                })}
              </div>
            </div>
            <label className="f" style={{ maxWidth: 260 }}>Max Price: {peso(maxPrice)}
              <input type="range" min={200} max={3000} step={100} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} />
            </label>
          </div>
        )}
      </div>

      {list.length ? <div key={cat + sort + period + diet} className="grid-auto stagger">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <Empty icon="search" title="Nothing under this moon" text="No dishes match these filters." action={<button className="btn btn-o btn-sm" onClick={() => { setQ(""); setCat("All"); setPeriod("All"); setDiet("All"); setExclAllergens([]); setMaxPrice(3000); }}>Reset Filters</button>} />}
    </div>
  );
}

export function FoodDetail({ id, query }: { id: string; query: string }) {
  const { products, product, addToCart, favorites, setFavorites, setDirect, reviews, addReview, authed, toast, guestTable } = useApp();
  const p = product(id);
  const [qty, setQty] = useState(1); const [note, setNote] = useState("");
  const [sel, setSel] = useState<Record<string, string[]>>(() => Object.fromEntries((p?.modifiers ?? []).map((g) => [g.name, g.required ? [g.options.find((o) => o.available !== false)?.label ?? g.options[0]?.label ?? ""] : []])));
  const [open, setOpen] = useState(query.includes("reviews"));
  const [rf, setRf] = useState(0); const [rs, setRs] = useState("new");
  const [myR, setMyR] = useState(0); const [hov, setHov] = useState(0); const [myC, setMyC] = useState("");
  const revRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (query.includes("reviews")) setTimeout(() => revRef.current?.scrollIntoView({ behavior: "smooth" }), 250); }, [query]);
  if (!p) return <Empty icon="search" title="Dish not found" text="This item may have been retired from the menu." action={<button className="btn btn-o btn-sm" onClick={() => go("/app/menu")}>Back to Menu</button>} />;
  const mods = Object.values(sel).flat();
  const modPrice = p.modifiers.flatMap((g) => g.options.filter((o) => sel[g.name]?.includes(o.label))).reduce((a, o) => a + o.price, 0);
  const fav = favorites.includes(p.id); const off = !p.available || !!p.archived;
  const mine = reviews.filter((r) => r.productId === p.id && !r.hidden);
  const shown = mine.filter((r) => !rf || r.rating === rf).sort((a, b) => (rs === "new" ? b.date.localeCompare(a.date) : b.rating - a.rating));
  const upsells = products.filter((x) => x.id !== p.id && x.available && !x.archived && (p.category === "Drinks" ? x.category !== "Drinks" : x.category === "Drinks" || x.category === "Desserts")).slice(0, 3);
  const pick = (g: string, label: string, multi: boolean) => setSel((s) => ({ ...s, [g]: multi ? (s[g].includes(label) ? s[g].filter((x) => x !== label) : [...s[g], label]) : [label] }));
  const dineIn = () => { if (off) return; setDirect({ key: "direct", productId: p.id, qty, mods, modPrice, note }); go("/app/checkout?direct" + (guestTable ? `&table=${guestTable}` : "")); };

  return (
    <div style={{ display: "grid", gap: 36 }}>
      <button className="btn-t fade-up" onClick={() => history.back()} style={{ justifySelf: "start", display: "flex", gap: 6, alignItems: "center" }}><Icon n="arrowL" s={15} /> Back</button>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 36 }}>
        <div className="fade-up" style={{ position: "relative" }}>
          <Img src={p.image} alt={p.name} h={460} style={{ borderRadius: 20, border: "1px solid var(--line)" }} className="zoom" />
          <button onClick={() => { setFavorites((f) => (fav ? f.filter((x) => x !== p.id) : [...f, p.id])); toast(fav ? "Removed from favourites" : "Saved to favourites"); }} aria-label="Favourite" className="btn" style={{ position: "absolute", top: 16, right: 16, background: "rgba(10,10,15,.7)", padding: 11, color: fav ? "var(--gold)" : "var(--fg)" }}><Icon n="heart" fill={fav ? "currentColor" : "none"} /></button>
        </div>
        <div className="stagger" style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><span className="tag dim">{p.category} · {p.menuPeriod}</span>{[...p.tags, ...p.dietary].map((t) => <span key={t} className="tag">{t}</span>)}{off && <span className="tag red">Unavailable</span>}</div>
          <h1 style={{ fontSize: "clamp(32px,4vw,48px)", lineHeight: 1.02 }}>{p.name}</h1>
          <button onClick={() => { setOpen(true); setTimeout(() => revRef.current?.scrollIntoView({ behavior: "smooth" }), 50); }} style={{ display: "flex", gap: 8, alignItems: "center", justifySelf: "start" }}><Stars v={p.rating} s={14} /><span>{p.rating.toFixed(1)}</span><span className="muted">· {p.reviews} reviews</span></button>
          <p style={{ color: "var(--cm)", fontSize: 15 }}>{p.description}</p>
          <div style={{ display: "flex", gap: 22, fontSize: 13 }} className="muted"><span style={{ display: "flex", gap: 6 }}><Icon n="clock" s={15} />{p.prep} min</span><span style={{ display: "flex", gap: 6 }}><Icon n="flame" s={15} />{p.calories} kcal</span><span style={{ display: "flex", gap: 6, color: off ? "var(--danger)" : "var(--ok)" }}><Icon n="leaf" s={15} />{off ? "Out of stock" : "In stock"}</span></div>
          {(p.allergens ?? []).length > 0 && (
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <span className="muted" style={{ fontSize: 12 }}>Allergens:</span>
              {(p.allergens ?? []).map((a) => <span key={a} className="tag red">{a}</span>)}
            </div>
          )}
          <div><div className="eyebrow" style={{ color: "var(--muted)", marginBottom: 8 }}>Ingredients</div><p style={{ fontSize: 13 }}>{p.ingredients.join(" · ")}</p></div>
          {p.modifiers.map((g) => (
            <div key={g.name}>
              <div className="eyebrow" style={{ color: "var(--muted)", marginBottom: 8 }}>{g.name} {g.required ? <span className="gold">· required</span> : "· optional"}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {g.options.map((o) => <button key={o.label} disabled={o.available === false} className={"chip" + (sel[g.name]?.includes(o.label) ? " on" : "")} onClick={() => pick(g.name, o.label, g.multi)}>{o.label}{o.price ? ` +${peso(o.price)}` : ""}{o.available === false ? " · 86'd" : ""}</button>)}
              </div>
            </div>
          ))}
          <label className="f">Special instruction<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. sauce on the side" maxLength={120} /></label>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", paddingTop: 8, borderTop: "1px solid var(--line)" }}>
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 999 }}>
              <button className="btn-t" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Icon n="minus" s={15} /></button>
              <span style={{ minWidth: 26, textAlign: "center" }}>{qty}</span>
              <button className="btn-t" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Increase"><Icon n="plus" s={15} /></button>
            </div>
            <span className="serif gold" style={{ fontSize: 26, marginRight: "auto" }}>{peso((p.price + modPrice) * qty)}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button className="btn btn-g" disabled={off} onClick={() => addToCart({ productId: p.id, qty, mods, modPrice, note })}><Icon n="bag" s={16} /> Add to Cart</button>
            <button className="btn btn-o" disabled={off} onClick={dineIn}><Icon n="table" s={16} /> Order for Dine-In</button>
          </div>
        </div>
      </div>

      {upsells.length > 0 && (
        <section style={{ display: "grid", gap: 12 }}>
          <h3 style={{ fontSize: 22 }}>Pairs Well With</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
            {upsells.map((u) => (
              <div key={u.id} className="card" style={{ padding: 12, display: "flex", gap: 12, alignItems: "center" }}>
                <Img src={u.image} alt={u.name} h={56} style={{ width: 56, borderRadius: 10, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="serif" style={{ fontSize: 15 }}>{u.name}</div>
                  <div className="gold" style={{ fontSize: 12.5 }}>{peso(u.price)}</div>
                </div>
                <button className="btn btn-o btn-sm" onClick={() => addToCart({ productId: u.id, qty: 1, mods: [], modPrice: 0 })}>+ Add</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section ref={revRef} className="card" style={{ padding: 0, overflow: "hidden", scrollMarginTop: 80 }}>
        <button onClick={() => setOpen(!open)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: 22 }} aria-expanded={open}>
          <span style={{ display: "flex", gap: 16, alignItems: "baseline" }}><span className="serif" style={{ fontSize: 24 }}>Reviews</span><span className="gold serif" style={{ fontSize: 20 }}>{p.rating.toFixed(1)}</span><span className="muted">{p.reviews} total</span></span>
          <Icon n="chevD" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .4s" }} />
        </button>
        {open && (
          <div className="fade-in" style={{ padding: "0 22px 22px", display: "grid", gap: 18 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "space-between" }}>
              <div className="hscroll">{[0, 5, 4, 3, 2, 1].map((n) => <button key={n} className={"chip" + (rf === n ? " on" : "")} onClick={() => setRf(n)}>{n ? `${n} ★` : "All"}</button>)}</div>
              <select value={rs} onChange={(e) => setRs(e.target.value)} style={{ width: 170 }} aria-label="Sort reviews"><option value="new">Newest</option><option value="top">Highest Rating</option></select>
            </div>
            {authed && (
              <form onSubmit={(e) => { e.preventDefault(); if (!myR || myC.trim().length < 5) return toast("Pick a rating and write at least 5 characters"); addReview(p.id, myR, myC.trim()); setMyR(0); setMyC(""); }} className="card" style={{ padding: 16, background: "var(--s2)", display: "grid", gap: 10 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}><span className="muted" style={{ fontSize: 12 }}>Your rating</span>
                  <span onMouseLeave={() => setHov(0)} style={{ display: "flex", gap: 2 }}>{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onMouseEnter={() => setHov(n)} onClick={() => setMyR(n)} aria-label={`${n} stars`} className="gold"><Icon n="star" s={20} fill={n <= (hov || myR) ? "currentColor" : "none"} /></button>)}</span>
                </div>
                <textarea rows={2} value={myC} onChange={(e) => setMyC(e.target.value)} placeholder="Share what you loved…" aria-label="Review" />
                <button className="btn btn-g btn-sm" style={{ justifySelf: "end" }} disabled={!myR}>Publish Review</button>
              </form>
            )}
            <div className="stagger" style={{ display: "grid", gap: 0 }}>
              {shown.length ? shown.map((r) => (
                <div key={r.id} style={{ display: "flex", gap: 14, padding: "16px 0", borderTop: "1px solid var(--line)" }}>
                  <span style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--gold-d)", color: "var(--gold-l)", display: "grid", placeItems: "center", fontSize: 13, flexShrink: 0 }}>{r.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>
                  <div style={{ display: "grid", gap: 4, flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><b style={{ fontWeight: 500 }}>{r.name}</b>{r.verified && <span className="tag green">Verified Purchase</span>}<span className="muted" style={{ fontSize: 12, marginLeft: "auto" }}>{r.date}</span></div>
                    <Stars v={r.rating} />
                    <p style={{ color: "var(--cm)" }}>{r.comment}</p>
                    {r.reply && <p style={{ fontSize: 12.5, borderLeft: "2px solid var(--gold)", paddingLeft: 10 }} className="muted"><span className="gold">The Hungry Moon:</span> {r.reply}</p>}
                  </div>
                </div>
              )) : <p className="muted" style={{ padding: 12 }}>No {rf}-star reviews yet.</p>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
