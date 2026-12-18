import { createClient } from "@supabase/supabase-js";

const url = (import.meta.env.VITE_SUPABASE_URL as string) || "https://wmilapkfbmmzxshuacsp.supabase.co";
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) || "sb_publishable_LP1w_gMZtifHxQCLBXh0HA_Nkqpybnh";

export const supabase = url && key ? createClient(url, key, { realtime: { params: { eventsPerSecond: 10 } } }) : null;

export const HM_TABLES = {
  products: "hm_products",
  orders: "hm_orders",
  tables: "hm_tables",
  ingredients: "hm_ingredients",
  recipes: "hm_recipes",
  staff: "hm_staff",
  shifts: "hm_shifts",
  reservations: "hm_reservations",
  waitlist: "hm_waitlist",
  serviceRequests: "hm_service_requests",
  reviews: "hm_reviews",
  promos: "hm_promos",
  giftCards: "hm_gift_cards",
  purchaseOrders: "hm_purchase_orders",
  wastage: "hm_wastage",
  alerts: "hm_alerts",
  messages: "hm_messages",
  auditLogs: "hm_audit_logs",
  customers: "hm_customers",
  dailyStats: "hm_daily_stats",
  settings: "hm_settings",
} as const;

export async function fetchTableSafe<T>(table: string): Promise<{ ok: boolean; rows: T[] }> {
  if (!supabase) return { ok: false, rows: [] };
  const all: T[] = [];
  let from = 0;
  const page = 1000;
  while (true) {
    const { data, error } = await supabase.from(table).select("data").range(from, from + page - 1);
    if (error) {
      console.error("[supabase:fetch]", table, error);
      return { ok: false, rows: [] };
    }
    if (!data || !data.length) break;
    for (const row of data) all.push(row.data as T);
    if (data.length < page) break;
    from += page;
  }
  return { ok: true, rows: all };
}

export async function fetchTable<T>(table: string): Promise<T[]> {
  const res = await fetchTableSafe<T>(table);
  return res.rows;
}

export async function upsertMany<T>(table: string, rows: T[], getId: (r: T) => string) {
  if (!supabase || !rows.length) return;
  const payload = rows.map((r) => ({ id: getId(r), data: r, updated_at: new Date().toISOString() }));
  for (let i = 0; i < payload.length; i += 50) {
    const { error } = await supabase.from(table).upsert(payload.slice(i, i + 50), { onConflict: "id" });
    if (error) console.error("[supabase:upsert]", table, error);
  }
}

const GUARDED_TABLES = new Set([
  "hm_staff", "hm_products", "hm_tables", "hm_ingredients", "hm_recipes", "hm_orders", "hm_settings",
  "hm_shifts", "hm_reservations", "hm_service_requests", "hm_promos", "hm_reviews", "hm_purchase_orders", "hm_wastage",
]);

let queue: Promise<void> = Promise.resolve();
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.then(() => undefined, () => undefined);
  return next;
}

export async function syncTable<T>(table: string, rows: T[], getId: (r: T) => string) {
  if (!supabase) return;
  if (rows.length === 0 && GUARDED_TABLES.has(table)) return;
  return enqueue(async () => {
    if (!supabase) return;
    await upsertMany(table, rows, getId);
    if (rows.length === 0) return;
    const { data, error } = await supabase.from(table).select("id");
    if (error) {
      console.error("[supabase:sync-select]", table, error);
      return;
    }
    if (data) {
      const keep = new Set(rows.map(getId));
      const delIds = data.map((r) => r.id as string).filter((id) => !keep.has(id));
      if (delIds.length) {
        const { error: delErr } = await supabase.from(table).delete().in("id", delIds);
        if (delErr) console.error("[supabase:sync-delete]", table, delErr);
      }
    }
  });
}
