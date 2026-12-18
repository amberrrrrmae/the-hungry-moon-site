import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as D from "./data";
import { fetchTableSafe, HM_TABLES, supabase, syncTable, upsertMany } from "./supabase";
import type {
  AppNotification, AuditEntry, CartItem, CashSession, ChatMsg, Course, CustomerProfile, DirectMessage, DMChannel, FulfillmentPreference, GiftCard,
  Ingredient, ItemStatus, MenuItem, NotifCat, NotificationPreferences, Order, PayMethod, PayStatus, ProductReview, Promotion,
  PurchaseOrder, Recipe, Reservation, ServiceRequest, ShiftEntry, StaffMember, Status, SystemAlert, TableT, Ticket, WaitlistEntry, WastageLog,
} from "./data";

const CKEY = "hungry-moon-customer-state-v3", OKEY = "hungry-moon-ops-state-v1";
export interface PromoResult { ok: boolean; discount: number; msg: string }
export interface Line { productId: string; qty: number; mods: string[]; modPrice: number; note?: string; seat?: number; course?: Course }
export interface Settings { onlineOrdering: boolean; lowStockAlerts: boolean; autoConfirm: boolean; statusAlerts: boolean; branch: string; taxRate: number; serviceRate: number; busyMode: boolean }
export interface Activity { at: string; text: string }

function load<T>(k: string): Partial<T> {
  try { const raw = localStorage.getItem(k) ?? (k === CKEY ? localStorage.getItem("hungry-moon-customer-state-v2") : null); return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
const nowIso = () => new Date().toISOString();
export const lineKey = (id: string, mods: string[], note = "") => id + "|" + [...mods].sort().join(",") + "|" + note.trim();
export const unitPrice = (p: MenuItem | undefined, l: { modPrice: number }) => (p ? p.price + l.modPrice : 0);

export const STATUS_FLOW: Status[] = ["received", "accepted", "preparing", "ready", "served", "completed"];
export const LABELS: Record<string, string[]> = {
  Delivery: ["Placed", "Accepted", "Preparing", "Ready", "Out for Delivery", "Completed"],
  Pickup: ["Placed", "Accepted", "Preparing", "Ready", "Picked Up", "Completed"],
  "Take-Out": ["Placed", "Accepted", "Preparing", "Ready", "Picked Up", "Completed"],
  "Dine-In": ["Placed", "Accepted", "Preparing", "Ready", "Served", "Completed"],
};
export const statusLabel = (o: Order) => {
  if (o.status === "cancelled") return "Cancelled";
  if (o.status === "refunded") return "Refunded";
  if (o.status === "on_hold") return "On Hold";
  if (o.status === "rejected") return "Rejected";
  return LABELS[o.fulfillment.type][STATUS_FLOW.indexOf(o.status)] ?? o.status;
};
export const tierInfo = (p: number) => { const t = D.tierOf(p); const next = t === "Silver" ? 1000 : t === "Gold" ? 2000 : null; const base = t === "Silver" ? 0 : t === "Gold" ? 1000 : 2000; return { tier: t, next, toNext: next ? next - p : 0, pct: next ? ((p - base) / (next - base)) * 100 : 100 }; };

function normalizeStaff(list?: StaffMember[]): StaffMember[] {
  if (!Array.isArray(list) || list.length === 0) return D.SEED_STAFF;
  const merged = list.map((s) => {
    const base = D.SEED_STAFF.find((b) => b.id === s.id || b.username === s.username);
    const role = s.role || base?.role || "Floor Service";
    return {
      ...(base ?? {}),
      ...s,
      username: (s.username || base?.username || "").toLowerCase(),
      password: s.password || base?.password || "moonlight",
      pin: s.pin || base?.pin || "1111",
      role,
      status: s.status || base?.status || "Active",
      perms: s.perms || base?.perms || D.ROLE_PERMS[role],
    } as StaffMember;
  });
  for (const core of D.SEED_STAFF.slice(0, 3)) {
    if (!merged.some((x) => x.id === core.id || x.username === core.username)) merged.unshift(core);
  }
  return merged;
}

function useStore() {
  const c = useMemo(() => load<any>(CKEY), []);
  const o = useMemo(() => load<any>(OKEY), []);
  const [products, setProducts] = useState<MenuItem[]>(() => {
    const raw: MenuItem[] = Array.isArray(o.products) && o.products.length > 0 ? o.products : D.SEED_PRODUCTS;
    return raw.map((p) => {
      const base = D.SEED_PRODUCTS.find((s) => s.id === p.id);
      return { ...(base ?? {}), ...p, cost: p.cost ?? base?.cost ?? Math.round(p.price * 0.3), station: p.station ?? base?.station ?? "Grill", allergens: p.allergens ?? base?.allergens ?? [], menuPeriod: p.menuPeriod ?? base?.menuPeriod ?? "All Day" };
    });
  });
  const [orders, setOrders] = useState<Order[]>(() => (Array.isArray(c.orders) && c.orders.length > 0 ? c.orders : D.buildSeedOrders(D.SEED_PRODUCTS)));
  const [cart, setCart] = useState<CartItem[]>(c.cart ?? [{ key: lineKey("P010", ["Steamed Rice"]), productId: "P010", qty: 1, mods: ["Steamed Rice"], modPrice: 0, note: "" }, { key: lineKey("P024", ["Regular"]), productId: "P024", qty: 2, mods: ["Regular"], modPrice: 0, note: "" }]);
  const [direct, setDirect] = useState<CartItem | null>(null);
  const [guestTable, setGuestTable] = useState<string | null>(c.guestTable ?? null);
  const [customer, setCustomer] = useState<CustomerProfile>(c.customer ?? D.ME);
  const [loyaltyPoints, setPoints] = useState<number>(c.loyaltyPoints ?? 1480);
  const [notifications, setNotifs] = useState<AppNotification[]>(c.notifications ?? seedNotifs());
  const [prefs, setPrefs] = useState<NotificationPreferences>(c.prefs ?? { Order: true, Promotion: true, Reservation: true, Reward: true, Review: true, Account: true, analytics: true, personalized: true });
  const [reservations, setReservations] = useState<Reservation[]>(c.reservations ?? D.SEED_RESERVATIONS);
  const [reviews, setReviews] = useState<ProductReview[]>(c.reviews ?? D.SEED_REVIEWS);
  const [favorites, setFavorites] = useState<string[]>(c.favorites ?? ["P001", "P030", "P010"]);
  const [claimed, setClaimed] = useState<string[]>(c.claimed ?? ["PR5"]);
  const [ingredients, setIngredients] = useState<Ingredient[]>(() => (Array.isArray(o.ingredients) && o.ingredients.length > 0 ? o.ingredients : D.SEED_INGREDIENTS));
  const [recipes, setRecipes] = useState<Recipe[]>(() => (Array.isArray(o.recipes) && o.recipes.length > 0 ? o.recipes : D.SEED_RECIPES));
  const [staff, setStaff] = useState<StaffMember[]>(() => normalizeStaff(o.staff));
  const [promos, setPromos] = useState<Promotion[]>(() => (Array.isArray(o.promos) && o.promos.length > 0 ? o.promos : D.SEED_PROMOS));
  const [tables, setTables] = useState<TableT[]>(() => (Array.isArray(o.tables) && o.tables.length > 0 ? o.tables : D.SEED_TABLES));
  const [tickets, setTickets] = useState<Ticket[]>(o.tickets ?? D.SEED_TICKETS);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(() => (Array.isArray(o.serviceRequests) && o.serviceRequests.length > 0 ? o.serviceRequests : D.SEED_SERVICE_REQUESTS));
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>(() => (Array.isArray(o.waitlist) && o.waitlist.length > 0 ? o.waitlist : D.SEED_WAITLIST));
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => (Array.isArray(o.purchaseOrders) && o.purchaseOrders.length > 0 ? o.purchaseOrders : D.SEED_POS));
  const [wastage, setWastage] = useState<WastageLog[]>(() => (Array.isArray(o.wastage) && o.wastage.length > 0 ? o.wastage : D.SEED_WASTAGE));
  const [giftCards, setGiftCards] = useState<GiftCard[]>(() => (Array.isArray(o.giftCards) && o.giftCards.length > 0 ? o.giftCards : D.SEED_GIFT_CARDS));
  const [shifts, setShifts] = useState<ShiftEntry[]>(() => (Array.isArray(o.shifts) && o.shifts.length > 0 ? o.shifts : D.SEED_SHIFTS));
  const [cashSession, setCashSession] = useState<CashSession>(o.cashSession ?? D.SEED_CASH_SESSION);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() => (Array.isArray(o.auditLogs) && o.auditLogs.length > 0 ? o.auditLogs : D.SEED_AUDIT));
  const [kitchenChat, setKitchenChat] = useState<ChatMsg[]>(o.kitchenChat ?? D.SEED_CHAT);
  const [systemAlerts, setSystemAlerts] = useState<SystemAlert[]>(() => (Array.isArray(o.systemAlerts) && o.systemAlerts.length > 0 ? o.systemAlerts : D.SEED_ALERTS));
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>(() => (Array.isArray(o.directMessages) && o.directMessages.length > 0 ? o.directMessages : D.SEED_DMS));
  const [settings, setSettings] = useState<Settings>({ onlineOrdering: true, lowStockAlerts: true, autoConfirm: false, statusAlerts: true, branch: "BGC Flagship", taxRate: 8, serviceRate: 10, busyMode: false, ...(o.settings ?? {}) });
  const [activity, setActivity] = useState<Activity[]>(o.activity ?? [
    { at: "19:36", text: "HM-1034 moved to Ready by Chef Ramon" }, { at: "19:28", text: "Shipment received: Calamansi +12 kg" }, { at: "19:15", text: "Table 5 requested the bill" }, { at: "18:52", text: "Seafood Kare-Kare marked 86'd" }, { at: "18:40", text: "Reservation RSV-5210 confirmed" },
  ]);
  const [authed, setAuthed] = useState<boolean>(c.authed ?? false);
  const [staffUser, setStaffUser] = useState<string | null>(o.staffUser ?? null);
  const [toastMsg, setToast] = useState<string | null>(null);
  const tRef = useRef<number>(0);
  const bcRef = useRef<BroadcastChannel | null>(null);
  const syncingRef = useRef(false);
  const [supabaseLive, setSupabaseLive] = useState(false);
  const sbReadyRef = useRef(false);
  const sbSyncingRef = useRef(false);
  const lastPushRef = useRef<Record<string, number>>({});
  const lastPullRef = useRef<Record<string, number>>({});
  const pushTimersRef = useRef<Record<string, number>>({});
  const pullTimersRef = useRef<Record<string, number>>({});

  // Supabase initial hydration + auto-seed + live Realtime subscription
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    const sb = supabase;
    (async () => {
      const probe = await sb.from(HM_TABLES.products).select("id").limit(1);
      if (probe.error || cancelled) return;
      setSupabaseLive(true);

      const loadOrSeed = async <T,>(table: string, seed: T[], getId: (r: T) => string, apply: (rows: T[]) => void) => {
        const res = await fetchTableSafe<T>(table);
        if (!res.ok || cancelled) return;
        if (res.rows.length > 0) {
          lastPullRef.current[table] = Date.now();
          apply(res.rows);
        } else if (seed.length > 0) {
          lastPushRef.current[table] = Date.now();
          await upsertMany(table, seed, getId);
        }
      };

      sbSyncingRef.current = true;
      const loaders: (() => Promise<void>)[] = [
        () => loadOrSeed(HM_TABLES.products, products, (x) => x.id, setProducts),
        () => loadOrSeed(HM_TABLES.orders, orders, (x) => x.id, setOrders),
        () => loadOrSeed(HM_TABLES.tables, tables, (x) => x.id, setTables),
        () => loadOrSeed(HM_TABLES.ingredients, ingredients, (x) => x.id, setIngredients),
        () => loadOrSeed(HM_TABLES.recipes, recipes, (x) => x.productId, setRecipes),
        () => loadOrSeed(HM_TABLES.staff, staff, (x) => x.id, (rows) => setStaff(normalizeStaff(rows))),
        () => loadOrSeed(HM_TABLES.shifts, shifts, (x) => x.id, setShifts),
        () => loadOrSeed(HM_TABLES.reservations, reservations, (x) => x.id, setReservations),
        () => loadOrSeed(HM_TABLES.waitlist, waitlist, (x) => x.id, setWaitlist),
        () => loadOrSeed(HM_TABLES.serviceRequests, serviceRequests, (x) => x.id, setServiceRequests),
        () => loadOrSeed(HM_TABLES.reviews, reviews, (x) => x.id, setReviews),
        () => loadOrSeed(HM_TABLES.promos, promos, (x) => x.id, setPromos),
        () => loadOrSeed(HM_TABLES.giftCards, giftCards, (x) => x.code, setGiftCards),
        () => loadOrSeed(HM_TABLES.purchaseOrders, purchaseOrders, (x) => x.id, setPurchaseOrders),
        () => loadOrSeed(HM_TABLES.wastage, wastage, (x) => x.id, setWastage),
        () => loadOrSeed(HM_TABLES.alerts, systemAlerts, (x) => x.id, setSystemAlerts),
        () => loadOrSeed(HM_TABLES.messages, directMessages, (x) => x.id, setDirectMessages),
        () => loadOrSeed(HM_TABLES.auditLogs, auditLogs, (x) => x.id, setAuditLogs),
        () => loadOrSeed(HM_TABLES.customers, D.SEED_CUSTOMERS, (x) => x.id, () => {}),
        () => loadOrSeed(HM_TABLES.dailyStats, D.DAILY, (x) => x.d, () => {}),
        () => loadOrSeed(HM_TABLES.settings, [{ id: "main", ...settings }], (x) => x.id, (rows) => { if (rows[0]) setSettings(rows[0]); }),
      ];
      for (let i = 0; i < loaders.length; i += 3) {
        if (cancelled) break;
        await Promise.all(loaders.slice(i, i + 3).map((fn) => fn()));
      }
      setTimeout(() => {
        if (cancelled) return;
        Object.values(pushTimersRef.current).forEach((t) => window.clearTimeout(t));
        pushTimersRef.current = {};
        sbSyncingRef.current = false;
        sbReadyRef.current = true;
      }, 600);
    })();

    const ch = sb.channel("hm-live").on("postgres_changes", { event: "*", schema: "public" }, (payload) => {
      const tbl = payload.table;
      if (!tbl || Date.now() - (lastPushRef.current[tbl] ?? 0) < 3500) return;
      if (pullTimersRef.current[tbl]) window.clearTimeout(pullTimersRef.current[tbl]);
      pullTimersRef.current[tbl] = window.setTimeout(async () => {
        if (cancelled || Date.now() - (lastPushRef.current[tbl] ?? 0) < 3500) return;
        const pull = async <T,>(t: string, set: (v: T[]) => void, requireNonEmpty = false) => {
          const res = await fetchTableSafe<T>(t);
          if (!res.ok || cancelled) return;
          if (requireNonEmpty && res.rows.length === 0) return;
          lastPullRef.current[t] = Date.now();
          set(res.rows);
        };
        if (tbl === HM_TABLES.products) await pull(tbl, setProducts, true);
        else if (tbl === HM_TABLES.orders) await pull(tbl, setOrders);
        else if (tbl === HM_TABLES.tables) await pull(tbl, setTables, true);
        else if (tbl === HM_TABLES.ingredients) await pull(tbl, setIngredients, true);
        else if (tbl === HM_TABLES.recipes) await pull(tbl, setRecipes);
        else if (tbl === HM_TABLES.staff) {
          const res = await fetchTableSafe<StaffMember>(tbl);
          if (res.ok && res.rows.length > 0 && !cancelled) {
            lastPullRef.current[tbl] = Date.now();
            setStaff(normalizeStaff(res.rows));
          }
        }
        else if (tbl === HM_TABLES.shifts) await pull(tbl, setShifts);
        else if (tbl === HM_TABLES.reservations) await pull(tbl, setReservations);
        else if (tbl === HM_TABLES.waitlist) await pull(tbl, setWaitlist);
        else if (tbl === HM_TABLES.serviceRequests) await pull(tbl, setServiceRequests);
        else if (tbl === HM_TABLES.reviews) await pull(tbl, setReviews);
        else if (tbl === HM_TABLES.promos) await pull(tbl, setPromos);
        else if (tbl === HM_TABLES.giftCards) await pull(tbl, setGiftCards);
        else if (tbl === HM_TABLES.purchaseOrders) await pull(tbl, setPurchaseOrders);
        else if (tbl === HM_TABLES.wastage) await pull(tbl, setWastage);
        else if (tbl === HM_TABLES.alerts) await pull(tbl, setSystemAlerts);
        else if (tbl === HM_TABLES.messages) await pull(tbl, setDirectMessages);
        else if (tbl === HM_TABLES.auditLogs) await pull(tbl, setAuditLogs);
        else if (tbl === HM_TABLES.settings) {
          const res = await fetchTableSafe<Settings & { id?: string }>(tbl);
          if (res.ok && res.rows[0] && !cancelled) {
            lastPullRef.current[tbl] = Date.now();
            setSettings(res.rows[0]);
          }
        }
      }, 450);
    }).subscribe();

    return () => {
      cancelled = true;
      Object.values(pushTimersRef.current).forEach((t) => window.clearTimeout(t));
      Object.values(pullTimersRef.current).forEach((t) => window.clearTimeout(t));
      sb.removeChannel(ch);
    };
  }, []);

  const sbPush = <T,>(table: string, rows: T[], getId: (r: T) => string) => {
    if (!sbReadyRef.current || sbSyncingRef.current) return;
    if (Date.now() - (lastPullRef.current[table] ?? 0) < 2000) return;
    if (pushTimersRef.current[table]) window.clearTimeout(pushTimersRef.current[table]);
    pushTimersRef.current[table] = window.setTimeout(() => {
      lastPushRef.current[table] = Date.now();
      void syncTable(table, rows, getId);
    }, 800);
  };
  useEffect(() => sbPush(HM_TABLES.products, products, (x) => x.id), [products]);
  useEffect(() => sbPush(HM_TABLES.orders, orders, (x) => x.id), [orders]);
  useEffect(() => sbPush(HM_TABLES.tables, tables, (x) => x.id), [tables]);
  useEffect(() => sbPush(HM_TABLES.ingredients, ingredients, (x) => x.id), [ingredients]);
  useEffect(() => sbPush(HM_TABLES.recipes, recipes, (x) => x.productId), [recipes]);
  useEffect(() => sbPush(HM_TABLES.staff, staff, (x) => x.id), [staff]);
  useEffect(() => sbPush(HM_TABLES.shifts, shifts, (x) => x.id), [shifts]);
  useEffect(() => sbPush(HM_TABLES.reservations, reservations, (x) => x.id), [reservations]);
  useEffect(() => sbPush(HM_TABLES.waitlist, waitlist, (x) => x.id), [waitlist]);
  useEffect(() => sbPush(HM_TABLES.serviceRequests, serviceRequests, (x) => x.id), [serviceRequests]);
  useEffect(() => sbPush(HM_TABLES.reviews, reviews, (x) => x.id), [reviews]);
  useEffect(() => sbPush(HM_TABLES.promos, promos, (x) => x.id), [promos]);
  useEffect(() => sbPush(HM_TABLES.giftCards, giftCards, (x) => x.code), [giftCards]);
  useEffect(() => sbPush(HM_TABLES.purchaseOrders, purchaseOrders, (x) => x.id), [purchaseOrders]);
  useEffect(() => sbPush(HM_TABLES.wastage, wastage, (x) => x.id), [wastage]);
  useEffect(() => sbPush(HM_TABLES.alerts, systemAlerts, (x) => x.id), [systemAlerts]);
  useEffect(() => sbPush(HM_TABLES.messages, directMessages, (x) => x.id), [directMessages]);
  useEffect(() => sbPush(HM_TABLES.auditLogs, auditLogs, (x) => x.id), [auditLogs]);
  useEffect(() => sbPush(HM_TABLES.settings, [{ id: "main", ...settings }], (x) => x.id), [settings]);

  useEffect(() => {
    try {
      const bc = new BroadcastChannel("hungry-moon-sync");
      bcRef.current = bc;
      bc.onmessage = (e) => {
        if (e.data?.type === "sync") {
          syncingRef.current = true;
          const nc = load<any>(CKEY), no = load<any>(OKEY);
          if (nc.orders?.length) setOrders(nc.orders);
          if (no.products?.length) setProducts(no.products);
          if (no.tables?.length) setTables(no.tables);
          if (no.serviceRequests) setServiceRequests(no.serviceRequests);
          if (no.kitchenChat) setKitchenChat(no.kitchenChat);
          if (no.waitlist) setWaitlist(no.waitlist);
          if (no.ingredients?.length) setIngredients(no.ingredients);
          if (no.recipes) setRecipes(no.recipes);
          if (no.systemAlerts) setSystemAlerts(no.systemAlerts);
          if (no.directMessages) setDirectMessages(no.directMessages);
          if (no.shifts) setShifts(no.shifts);
          if (no.auditLogs) setAuditLogs(no.auditLogs);
          if (no.staff?.length) setStaff(normalizeStaff(no.staff));
          setTimeout(() => { syncingRef.current = false; }, 50);
        }
      };
      return () => bc.close();
    } catch { return; }
  }, []);

  useEffect(() => {
    localStorage.setItem(CKEY, JSON.stringify({ cart, orders, customer, loyaltyPoints, notifications, prefs, reservations, reviews, favorites, claimed, authed, guestTable }));
    if (!syncingRef.current) bcRef.current?.postMessage({ type: "sync" });
  }, [cart, orders, customer, loyaltyPoints, notifications, prefs, reservations, reviews, favorites, claimed, authed, guestTable]);

  useEffect(() => {
    localStorage.setItem(OKEY, JSON.stringify({ products, ingredients, recipes, staff, promos, tables, tickets, serviceRequests, waitlist, purchaseOrders, wastage, giftCards, shifts, cashSession, auditLogs, kitchenChat, systemAlerts, directMessages, settings, activity, staffUser }));
    if (!syncingRef.current) bcRef.current?.postMessage({ type: "sync" });
  }, [products, ingredients, recipes, staff, promos, tables, tickets, serviceRequests, waitlist, purchaseOrders, wastage, giftCards, shifts, cashSession, auditLogs, kitchenChat, systemAlerts, directMessages, settings, activity, staffUser]);

  const toast = useCallback((m: string) => { setToast(m); window.clearTimeout(tRef.current); tRef.current = window.setTimeout(() => setToast(null), 2800); }, []);
  const log = useCallback((text: string) => setActivity((a) => [{ at: new Date().toTimeString().slice(0, 5), text }, ...a].slice(0, 40)), []);
  const addAudit = useCallback((actor: string, action: string, target: string) => {
    setAuditLogs((a) => [{ id: "AUD-" + Date.now() + Math.random().toString(36).slice(2, 5), at: new Date().toLocaleString("sv-SE").slice(0, 19), actor, action, target }, ...a].slice(0, 120));
  }, []);
  const prefsRef = useRef(prefs); prefsRef.current = prefs;
  const notify = useCallback((key: string, cat: NotifCat, title: string, body: string, to: string) => {
    if (!prefsRef.current[cat]) return;
    setNotifs((n) => (n.some((x) => x.key === key) ? n : [{ id: "N" + Date.now() + Math.random().toString(36).slice(2, 5), key, cat, title, body, at: nowIso(), read: false, to }, ...n]));
  }, []);

  const product = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  const addToCart = (l: Line) => {
    const p = product(l.productId); if (!p || !p.available || p.archived) { toast("This dish is unavailable right now"); return false; }
    const key = lineKey(l.productId, l.mods, l.note);
    setCart((c) => (c.some((x) => x.key === key) ? c.map((x) => (x.key === key ? { ...x, qty: x.qty + l.qty } : x)) : [...c, { key, productId: l.productId, qty: l.qty, mods: l.mods, modPrice: l.modPrice, note: l.note ?? "", seat: l.seat, course: l.course }]));
    toast(`${p.name} added to bag`); return true;
  };
  const setQty = (key: string, qty: number) => setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty } : x))));

  const checkPromo = (code: string, lines: CartItem[]): PromoResult => {
    const C = code.trim().toUpperCase(); if (!C) return { ok: false, discount: 0, msg: "" };
    if (D.TODAY >= new Date(2027, 0, 1)) return { ok: false, discount: 0, msg: "This code has expired" };
    const pm = promos.find((p) => p.code === C);
    if (pm && !pm.active) return { ok: false, discount: 0, msg: "This campaign is paused" };
    const sumCat = (cat: string) => lines.reduce((a, l) => { const p = product(l.productId); return p && p.category === cat ? a + unitPrice(p, l) * l.qty : a; }, 0);
    const sub = lines.reduce((a, l) => a + unitPrice(product(l.productId), l) * l.qty, 0);
    if (C === "FILIPINO20") { const s = sumCat("Filipino"); return s >= 200 ? { ok: true, discount: Math.round(s * 0.2), msg: "20% off Filipino plates" } : { ok: false, discount: 0, msg: "Add ₱" + (200 - s) + " more in Filipino dishes" }; }
    if (C === "NEWMOON20") { const s = sumCat("Mains"); return s >= 500 ? { ok: true, discount: Math.round(s * 0.2), msg: "20% off Mains" } : { ok: false, discount: 0, msg: "Requires ₱500 in Mains (you have ₱" + s + ")" }; }
    if (C === "STARDUST10") { if (loyaltyPoints < 1000) return { ok: false, discount: 0, msg: "Requires 1,000 Stardust points" }; return sub >= 500 ? { ok: true, discount: Math.round(sub * 0.1), msg: "10% Stardust reward" } : { ok: false, discount: 0, msg: "Minimum order ₱500" }; }
    if (pm && pm.active) { return sub >= (pm.minSpend ?? 0) ? { ok: true, discount: Math.round(sub * 0.15), msg: pm.title } : { ok: false, discount: 0, msg: `Minimum ₱${pm.minSpend}` }; }
    return { ok: false, discount: 0, msg: "Code not recognised" };
  };

  const finalize = (ord: Order): Order => {
    let o2 = { ...ord };
    if (o2.payment.method === "Cash" && o2.payment.status !== "Paid") {
      o2.payment = { ...o2.payment, status: "Paid" };
      setCashSession((cs) => cs.status === "Open" ? { ...cs, cashSales: cs.cashSales + o2.total } : cs);
      if (o2.customerId === customer.id) notify("cash-" + o2.id, "Order", "Payment settled", `Cash payment for ${o2.id} recorded.`, "/app/orders");
    }
    if ((o2.payment.status === "Paid" || o2.payment.status === "Simulated paid") && o2.pointsAwarded == null) {
      const pts = Math.floor((o2.subtotal - o2.discount) / 100) * 10; o2.pointsAwarded = pts;
      if (o2.customerId === customer.id) { setPoints((p) => p + pts); notify("pts-" + o2.id, "Reward", `+${pts} Stardust earned`, `Thanks for ${o2.id}.`, "/app/profile"); notify("rev-" + o2.id, "Review", "How was your meal?", `Rate the dishes from ${o2.id}.`, "/app/orders"); }
    }
    return o2;
  };

  const setOrderStatus = (id: string, status: Status) => {
    setOrders((os) => os.map((x) => {
      if (x.id !== id) return x;
      let nx: Order = { ...x, status, timestamps: { ...(x.timestamps ?? {}), [status]: nowIso() } };
      if (status === "completed") nx = finalize(nx);
      if (status === "ready" && x.fulfillment.type === "Dine-In" && x.fulfillment.table) {
        setTables((t) => t.map((tb) => (tb.id === x.fulfillment.table ? { ...tb, state: "Food Ready" } : tb)));
        setServiceRequests((sr) => [{ id: "SR-" + Date.now(), tableId: x.fulfillment.table!, type: "Food Ready", note: `${x.id} ready at Expo`, status: "Open", createdAt: nowIso() }, ...sr]);
      }
      if (x.customerId === customer.id && settings.statusAlerts) {
        const lbl = statusLabel(nx);
        notify(`${id}-${status}`, "Order", `${id} · ${lbl}`, status === "completed" ? "Thank you for dining with us." : "Order status updated.", "/app/track/" + id);
      }
      if (status === "completed" && x.fulfillment.type === "Dine-In") setTables((t) => t.map((tb) => (tb.orderId === id ? { ...tb, state: "Bill Requested" } : tb)));
      return nx;
    }));
    log(`${id} → ${status}`);
  };

  const toggleItemStatus = (orderId: string, idx: number, next?: ItemStatus) => {
    setOrders((os) => os.map((x) => {
      if (x.id !== orderId) return x;
      const items = x.items.map((it, k) => k !== idx ? it : { ...it, status: next ?? (it.status === "ready" ? "served" : it.status === "preparing" ? "ready" : "preparing") });
      return { ...x, items };
    }));
  };

  const rejectOrder = (id: string, reason: string) => {
    setOrders((os) => os.map((x) => (x.id === id ? { ...x, status: "rejected", rejectReason: reason, timestamps: { ...(x.timestamps ?? {}), rejected: nowIso() } } : x)));
    addAudit("Staff", "Rejected Order", `${id}: ${reason}`);
    toast(`${id} rejected`);
  };

  const refundOrder = (id: string, reason: string) => {
    setOrders((os) => os.map((x) => (x.id === id ? { ...x, status: "refunded", rejectReason: reason, payment: { ...x.payment, status: "Refunded" }, timestamps: { ...(x.timestamps ?? {}), refunded: nowIso() } } : x)));
    addAudit("Admin", "Refunded Order", `${id}: ${reason}`);
    toast(`${id} refunded`);
  };

  const voidOrCompItem = (orderId: string, idx: number, mode: "void" | "comp") => {
    setOrders((os) => os.map((x) => {
      if (x.id !== orderId) return x;
      const items = x.items.map((it, k) => (k !== idx ? it : mode === "void" ? { ...it, status: "void" as ItemStatus } : { ...it, comped: true, price: 0 }));
      const subtotal = items.filter((i) => i.status !== "void").reduce((a, b) => a + b.price * b.qty, 0);
      const tax = Math.round((subtotal - x.discount) * (settings.taxRate / 100) * 100) / 100;
      return { ...x, items, subtotal, tax, total: Math.max(0, subtotal - x.discount + tax + (x.serviceCharge ?? 0) + (x.tip ?? 0) + x.fee) };
    }));
    addAudit("Service", mode === "void" ? "Voided Item" : "Comped Item", `${orderId} #${idx + 1}`);
    toast(mode === "void" ? "Item voided" : "Item comped");
  };

  const appendItemsToOrder = (orderId: string, lines: CartItem[]) => {
    setOrders((os) => os.map((x) => {
      if (x.id !== orderId) return x;
      const added = lines.map((l) => { const p = product(l.productId)!; return { productId: p.id, name: p.name, qty: l.qty, mods: l.mods, price: unitPrice(p, l), status: "pending" as ItemStatus, station: p.station, allergens: p.allergens }; });
      const items = [...x.items, ...added];
      const subtotal = items.filter((i) => i.status !== "void").reduce((a, b) => a + b.price * b.qty, 0);
      const tax = Math.round((subtotal - x.discount) * (settings.taxRate / 100) * 100) / 100;
      return { ...x, items, subtotal, tax, total: subtotal - x.discount + tax + (x.serviceCharge ?? 0) + (x.tip ?? 0) + x.fee, status: x.status === "served" ? "preparing" : x.status };
    }));
    toast("Added items to open order");
  };

  const settleCounter = (id: string, method: PayMethod) => {
    setOrders((os) => os.map((x) => (x.id === id ? finalize({ ...x, status: "completed", payment: { method, status: "Paid" } }) : x)));
    setTables((t) => t.map((tb) => (tb.orderId === id ? { id: tb.id, seats: tb.seats, zone: tb.zone, state: "Cleaning" } : tb)));
    log(`${id} settled via ${method}`); toast("Payment received · table set to Cleaning");
  };

  const deductRecipeStock = (lines: CartItem[]) => {
    setIngredients((ings) => {
      const next = ings.map((ing) => ({ ...ing }));
      lines.forEach((l) => {
        const rec = recipes.find((r) => r.productId === l.productId);
        rec?.items.forEach((ri) => {
          const target = next.find((x) => x.id === ri.ingredientId);
          if (target) target.qty = Math.max(0, +(target.qty - ri.qty * l.qty).toFixed(3));
        });
      });
      return next;
    });
  };

  const placeOrder = (args: {
    lines: CartItem[]; fulfillment: FulfillmentPreference; method: PayMethod; payStatus: PayStatus; ref?: string; promo?: string;
    isDirect: boolean; utensils?: boolean; tip?: number; pointsUsed?: number; scheduledFor?: string; feeOverride?: number; guestName?: string; visitType?: Order["visitType"];
  }): { ok: boolean; id?: string; error?: string } => {
    const { lines, fulfillment: f } = args;
    if (!settings.onlineOrdering) return { ok: false, error: "Online ordering is paused." };
    if (!lines.length) return { ok: false, error: "Your bag is empty." };
    const bad = lines.find((l) => { const p = product(l.productId); return !p || !p.available || p.archived; });
    if (bad) return { ok: false, error: `${product(bad.productId)?.name ?? "An item"} is no longer available.` };
    if (f.type === "Dine-In" && !/^\d{1,2}$/.test(f.table ?? "")) return { ok: false, error: "Enter a valid table number." };
    if ((f.type === "Pickup" || f.type === "Take-Out") && !f.time) return { ok: false, error: "Choose a collection time." };
    if (f.type === "Delivery" && (!f.address?.trim() || !/^(09|\+639)\d{9}$/.test((f.phone ?? "").replace(/\s/g, "")))) return { ok: false, error: "Delivery needs an address and valid PH mobile (09XXXXXXXXX)." };
    let discount = 0;
    if (args.promo) { const r = checkPromo(args.promo, lines); if (!r.ok) return { ok: false, error: "Promo no longer valid: " + r.msg }; discount = r.discount; }
    const ptsDiscount = Math.min(args.pointsUsed ?? 0, loyaltyPoints);
    if (ptsDiscount > 0) setPoints((p) => p - ptsDiscount);
    discount += ptsDiscount;
    const subtotal = lines.reduce((a, l) => a + unitPrice(product(l.productId), l) * l.qty, 0);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * (settings.taxRate / 100) * 100) / 100;
    const serviceCharge = f.type === "Dine-In" ? Math.round(taxable * (settings.serviceRate / 100) * 100) / 100 : 0;
    const tip = args.tip ?? 0;
    const fee = f.type === "Delivery" ? (args.feeOverride ?? 99) : 0;
    const id = "HM-" + (Math.max(1000, ...orders.map((x) => +x.id.slice(3) || 1000)) + 1);
    const t0 = nowIso();
    const visitType: Order["visitType"] = args.visitType ?? (f.type === "Delivery" ? "Online Delivery" : f.type === "Take-Out" ? "Take-Out" : f.type === "Pickup" ? "Pickup" : "Walk-In");
    const ord: Order = {
      id, customerId: guestTable && !authed ? "GUEST" : customer.id, customerName: args.guestName || (guestTable && !authed ? `Table ${guestTable} Guest` : customer.name),
      createdAt: t0, items: lines.map((l) => { const p = product(l.productId)!; return { productId: p.id, name: p.name, qty: l.qty, mods: l.mods, price: unitPrice(p, l), status: "pending", course: l.course ?? (p.category === "Starters" ? "Starter" : p.category === "Desserts" ? "Dessert" : p.category === "Drinks" ? "Drink" : "Main"), seat: l.seat, station: p.station, allergens: p.allergens, note: l.note }; }),
      fulfillment: f, payment: { method: args.method, status: args.payStatus, ref: args.ref }, status: "received",
      subtotal, discount, tax, serviceCharge, tip, fee, total: taxable + tax + serviceCharge + tip + fee,
      promo: args.promo?.toUpperCase(), note: lines.map((l) => l.note).filter(Boolean).join(" · ") || undefined,
      utensils: args.utensils, scheduledFor: args.scheduledFor, visitType,
      checkInTime: f.type === "Dine-In" ? new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" }) : undefined,
      customerEmail: customer.email, customerPhone: f.phone || customer.phone, customerAddress: f.address || (f.type === "Dine-In" ? `Table ${f.table}` : "Counter Pickup"),
      timestamps: { received: t0 },
    };
    setOrders((os) => [ord, ...os]);
    deductRecipeStock(lines);
    if (args.isDirect) setDirect(null); else setCart([]);
    if (f.type === "Dine-In") setTables((t) => t.map((tb) => (tb.id === f.table ? { ...tb, state: "Ordered", guest: ord.customerName, orderId: id, seatedAt: tb.seatedAt ?? t0 } : tb)));
    notify("sub-" + id, "Order", "Order submitted", `${id} has reached our kitchen.`, "/app/track/" + id);
    log(`New order ${id} · ${f.type} · ${D.peso(ord.total)}`);
    return { ok: true, id };
  };

  const addServiceRequest = (tableId: string, type: ServiceRequest["type"], note?: string) => {
    const req: ServiceRequest = { id: "SR-" + Date.now(), tableId, type, note, status: "Open", createdAt: nowIso() };
    setServiceRequests((sr) => [req, ...sr]);
    setTables((t) => t.map((tb) => (tb.id === tableId ? { ...tb, state: type === "Request Bill" ? "Bill Requested" : "Needs Attention", request: note ?? type } : tb)));
    log(`Table ${tableId}: ${type}`);
    toast(`${type} sent to floor team`);
  };
  const ackRequest = (id: string, by: string) => setServiceRequests((sr) => sr.map((r) => (r.id === id ? { ...r, status: "Acknowledged", ackAt: nowIso(), by } : r)));
  const resolveRequest = (id: string) => setServiceRequests((sr) => sr.map((r) => (r.id === id ? { ...r, status: "Resolved", resolvedAt: nowIso() } : r)));

  const sendChat = (from: ChatMsg["from"], sender: string, text: string) => {
    if (!text.trim()) return;
    setKitchenChat((c) => [...c, { id: "CH-" + Date.now(), from, sender, text: text.trim(), at: new Date().toTimeString().slice(0, 5) }]);
  };

  const addReview = (productId: string, rating: number, comment: string, orderId?: string) => {
    const dish = product(productId);
    setReviews((r) => [{ id: "R" + Date.now(), productId, name: customer.name, rating, comment, date: D.ymd(new Date()), verified: true }, ...r]);
    setProducts((ps) => ps.map((p) => (p.id === productId ? { ...p, rating: +((p.rating * p.reviews + rating) / (p.reviews + 1)).toFixed(2), reviews: p.reviews + 1 } : p)));
    if (orderId) setOrders((os) => os.map((x) => (x.id === orderId ? { ...x, reviewed: true } : x)));
    setSystemAlerts((al) => [{ id: "ALT-REV-" + Date.now(), from: "Admin", sender: customer.name, targets: ["Kitchen"], severity: rating <= 3 ? "Warning" : "Info", title: `Dish Review (${rating}★): ${dish?.name ?? productId}`, message: `"${comment}"`, at: new Date().toTimeString().slice(0, 5), dismissedBy: [] }, ...al]);
    toast("Review published — Kitchen notified");
  };

  const addReservation = (r: Omit<Reservation, "id" | "status">) => {
    const id = "RSV-" + (5300 + reservations.length);
    setReservations((x) => [{ ...r, id, status: settings.autoConfirm ? "Confirmed" : "Pending", customerId: customer.id }, ...x]);
    notify("rsv-" + id, "Reservation", "Reservation received", `${r.venue} · ${r.date} at ${r.time} for ${r.guests}.`, "/app/events");
    return id;
  };

  const updateProduct = (id: string, patch: Partial<MenuItem>) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const addProduct = (p: Omit<MenuItem, "id">) => { const id = "P" + String(products.length + 1).padStart(3, "0"); setProducts((ps) => [...ps, { ...p, id }]); log(`Menu: added ${p.name}`); return id; };
  const deleteProduct = (id: string) => { setProducts((ps) => ps.filter((p) => p.id !== id)); toast("Dish deleted"); };
  const adjustIngredient = (id: string, qty: number, reason: string) => { setIngredients((x) => x.map((i) => (i.id === id ? { ...i, qty: Math.max(0, +qty.toFixed(3)) } : i))); log(`Inventory ${id} set to ${qty} (${reason})`); };
  const addIngredient = (ing: Omit<Ingredient, "id">) => { const id = "ING-" + String(ingredients.length + 1).padStart(3, "0"); setIngredients((x) => [...x, { ...ing, id }]); toast(`Added ${ing.name}`); };
  const deleteIngredient = (id: string) => { setIngredients((x) => x.filter((i) => i.id !== id)); toast("Supply removed"); };
  const deleteRecipe = (productId: string) => { setRecipes((rs) => rs.filter((r) => r.productId !== productId)); toast("Recipe deleted"); };

  const sendAlert = (a: Omit<SystemAlert, "id" | "at" | "dismissedBy">) => {
    const item: SystemAlert = { ...a, id: "ALT-" + Date.now(), at: new Date().toTimeString().slice(0, 5), dismissedBy: [] };
    setSystemAlerts((al) => [item, ...al]);
    if (a.targets.includes("Customer")) notify("alt-" + item.id, "Account", `${a.severity}: ${a.title}`, a.message, "/app/alerts");
    log(`[${a.severity}] ${a.from}: ${a.title}`);
    toast(`Alert sent to ${a.targets.join(", ")}`);
  };
  const dismissAlert = (id: string, role: string) => setSystemAlerts((al) => al.map((x) => x.id === id ? { ...x, dismissedBy: [...x.dismissedBy, role] } : x));
  const sendDM = (channel: DMChannel, from: DirectMessage["from"], sender: string, text: string, opts?: { customerId?: string; senderRole?: string }) => {
    if (!text.trim()) return;
    setDirectMessages((d) => [...d, { id: "DM-" + Date.now(), channel, from, sender, senderRole: opts?.senderRole, customerId: opts?.customerId, text: text.trim(), at: new Date().toTimeString().slice(0, 5) }]);
  };

  const removeTable = (id: string) => { setTables((ts) => ts.filter((t) => t.id !== id)); toast(`Table ${id} removed`); };
  const toggleTableReserved = (id: string) => {
    setTables((ts) => ts.map((t) => t.id === id ? { ...t, state: t.state === "Reserved" ? "Available" : "Reserved", guest: t.state === "Reserved" ? undefined : (t.guest || "Reserved Guest") } : t));
    toast(`Table ${id} updated`);
  };

  const clockIn = (staffId: string, name: string, role: string) => {
    const dt = new Date(), timeStr = dt.toTimeString().slice(0, 8), today = D.ymd(dt);
    setShifts((ss) => {
      const idx = ss.findIndex((s) => s.staffId === staffId && s.date === today);
      if (idx >= 0) return ss.map((s, i) => i === idx ? { ...s, clockedIn: timeStr, clockedOut: undefined } : s);
      return [{ id: "SH-" + Date.now(), staffId, name, role, date: today, start: timeStr.slice(0, 5), end: "23:00", clockedIn: timeStr, sales: 0, tips: 0 }, ...ss];
    });
    addAudit(name, "Clocked In", `${role} (${today} ${timeStr})`);
    toast(`Clocked in at ${timeStr.slice(0, 5)}`);
  };

  const clockOut = (staffId: string, name: string, role: string) => {
    const dt = new Date(), timeStr = dt.toTimeString().slice(0, 8), today = D.ymd(dt);
    setShifts((ss) => ss.map((s) => (s.staffId === staffId && s.date === today ? { ...s, clockedOut: timeStr } : s)));
    addAudit(name, "Clocked Out", `${role} (${today} ${timeStr})`);
    toast(`Clocked out at ${timeStr.slice(0, 5)}`);
  };

  const recordStaffLogin = (staffId: string, portal: string) => {
    const ts = new Date().toLocaleString("sv-SE").slice(0, 19);
    const member = staff.find((s) => s.id === staffId);
    setStaff((ss) => ss.map((s) => (s.id === staffId ? { ...s, lastLogin: ts.slice(0, 16) } : s)));
    if (member) addAudit(member.name, "Logged In", `${portal} portal`);
  };

  const recordStaffLogout = (staffId: string, portal: string) => {
    const member = staff.find((s) => s.id === staffId);
    if (member) addAudit(member.name, "Logged Out", `${portal} portal`);
  };

  const lowStock = ingredients.filter((i) => i.qty <= i.min);
  return {
    products, product, orders, setOrders, cart, setCart, direct, setDirect, guestTable, setGuestTable, customer, setCustomer, loyaltyPoints, setPoints,
    notifications, setNotifs, prefs, setPrefs, reservations, setReservations, reviews, setReviews, favorites, setFavorites, claimed, setClaimed,
    ingredients, setIngredients, recipes, setRecipes, staff, setStaff, promos, setPromos, tables, setTables, tickets, setTickets,
    serviceRequests, addServiceRequest, ackRequest, resolveRequest, waitlist, setWaitlist, purchaseOrders, setPurchaseOrders,
    wastage, setWastage, giftCards, setGiftCards, shifts, setShifts, cashSession, setCashSession, auditLogs, addAudit,
    kitchenChat, sendChat, systemAlerts, sendAlert, dismissAlert, directMessages, sendDM, clockIn, clockOut, recordStaffLogin, recordStaffLogout,
    settings, setSettings, activity, log, authed, setAuthed, staffUser, setStaffUser, toastMsg, toast, notify,
    addToCart, setQty, checkPromo, placeOrder, setOrderStatus, toggleItemStatus, rejectOrder, refundOrder, voidOrCompItem, appendItemsToOrder,
    settleCounter, addReview, addReservation, updateProduct, addProduct, deleteProduct, adjustIngredient, addIngredient, deleteIngredient, deleteRecipe, removeTable, toggleTableReserved, lowStock, supabaseLive,
    unread: notifications.filter((n) => !n.read).length, cartCount: cart.reduce((a, b) => a + b.qty, 0),
  };
}

function seedNotifs(): AppNotification[] {
  const h = (m: number) => new Date(Date.now() - m * 60000).toISOString();
  return [
    { id: "n1", key: "s1", cat: "Promotion", title: "New Moon Special is live", body: "Use NEWMOON20 for 20% off Mains tonight.", at: h(25), read: false, to: "/app/promos" },
    { id: "n2", key: "s2", cat: "Reward", title: "+150 Stardust earned", body: "Points from HM-1025 are now in your balance.", at: h(180), read: false, to: "/app/profile" },
    { id: "n3", key: "s3", cat: "Reservation", title: "Lunar Terrace confirmed", body: "Your table for 2 awaits on Dec 18, 7:30 PM.", at: h(60 * 26), read: false, to: "/app/events" },
    { id: "n4", key: "s4", cat: "Review", title: "Tell us about Kare-Kare", body: "Your review helps fellow Moonseekers choose.", at: h(60 * 50), read: true, to: "/app/orders" },
    { id: "n5", key: "s5", cat: "Account", title: "Password updated", body: "Your account security settings changed.", at: h(60 * 24 * 6), read: true, to: "/app/settings" },
    { id: "n6", key: "s6", cat: "Order", title: "HM-1025 delivered", body: "Hope the Sinigang hit the spot.", at: h(60 * 24 * 9), read: true, to: "/app/orders" },
  ];
}

type Store = ReturnType<typeof useStore>;
const Ctx = createContext<Store | null>(null);
export function AppProvider({ children }: { children: ReactNode }) { const s = useStore(); return <Ctx.Provider value={s}>{children}</Ctx.Provider>; }
export const useApp = () => useContext(Ctx)!;

export function useRoute() {
  const [r, setR] = useState(() => location.hash.slice(1) || "/");
  useEffect(() => { const f = () => { setR(location.hash.slice(1) || "/"); window.scrollTo({ top: 0 }); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return r;
}
export const go = (p: string) => { location.hash = p; };
