-- Run once in Supabase SQL Editor: https://supabase.com/dashboard/project/wmilapkfbmmzxshuacsp/sql/new
do $$
declare
  tbl text;
  tbls text[] := array[
    'hm_products','hm_orders','hm_tables','hm_ingredients','hm_recipes',
    'hm_staff','hm_shifts','hm_reservations','hm_waitlist','hm_service_requests',
    'hm_reviews','hm_promos','hm_gift_cards','hm_purchase_orders','hm_wastage',
    'hm_alerts','hm_messages','hm_audit_logs','hm_customers','hm_daily_stats','hm_settings'
  ];
begin
  foreach tbl in array tbls loop
    execute format('create table if not exists public.%I (id text primary key, data jsonb not null, updated_at timestamptz not null default now())', tbl);
    execute format('alter table public.%I enable row level security', tbl);
    execute format('drop policy if exists "hm_all" on public.%I', tbl);
    execute format('create policy "hm_all" on public.%I for all to anon, authenticated using (true) with check (true)', tbl);
    execute format('alter table public.%I replica identity full', tbl);
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
