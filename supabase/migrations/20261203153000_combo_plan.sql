begin;

-- Event setup is part of every standard single-event package.
update public.platform_plan_catalog
set features=jsonb_set(features,'{planning}','true'::jsonb,true),updated_at=now()
where code in ('free','plus','premium') and features->'planning' is distinct from 'true'::jsonb;

insert into public.platform_plan_catalog(code,label,price_ron,enabled,features,limits)
select 'combo','Combo',249,true,p.features,
 jsonb_build_object('events',jsonb_build_object('wedding',1,'baptism',1))
from public.platform_plan_catalog p where p.code='premium'
on conflict(code) do update set label=excluded.label,price_ron=excluded.price_ron,
 enabled=excluded.enabled,features=excluded.features,limits=excluded.limits,updated_at=now();

alter table public.platform_plan_catalog add constraint wedly_combo_paid_price
 check (code<>'combo' or price_ron>0);

create or replace function public.wedly_plan_rank(p_code text) returns integer
language sql immutable set search_path='' as $fn$
 select case p_code when 'free' then 1 when 'plus' then 2 when 'premium' then 3 when 'combo' then 4 else 5 end;
$fn$;

-- Combo always sells the same modules as Premium, with a different event allowance.
create function public.wedly_sync_combo_features() returns trigger
language plpgsql set search_path='' as $fn$
begin
 if new.code='premium' then
  update public.platform_plan_catalog set features=new.features,updated_at=now()
   where code='combo' and features is distinct from new.features;
 end if;
 return new;
end;
$fn$;
create trigger wedly_combo_follows_premium after update of features on public.platform_plan_catalog
 for each row when (new.code='premium' and old.features is distinct from new.features)
 execute function public.wedly_sync_combo_features();

create function public.wedly_keep_combo_features() returns trigger
language plpgsql set search_path='' as $fn$
begin
 select features into new.features from public.platform_plan_catalog where code='premium';
 return new;
end;
$fn$;
create trigger wedly_combo_uses_premium before update of features on public.platform_plan_catalog
 for each row when (new.code='combo') execute function public.wedly_keep_combo_features();

create table public.wedly_combo_events (
 order_id uuid primary key references public.wedly_payment_orders(id) on delete cascade,
 wedding_id uuid not null unique references public.weddings(id) on delete cascade
);
alter table public.wedly_combo_events enable row level security;
revoke all on public.wedly_combo_events from public,anon,authenticated;

create function public.wedly_claim_combo_event(p_order uuid,p_event uuid) returns void
language plpgsql security definer set search_path='' as $fn$
declare purchase public.wedly_payment_orders; origin_type text; target_type text;
begin
 select o.* into purchase from public.wedly_payment_orders o
 where o.id=p_order and o.plan_code='combo' and o.status='paid' for update;
 if not found or p_event is null or p_event=purchase.wedding_id or auth.uid() is null or
  (select count(*) from public.wedding_members m
   where m.wedding_id in (p_event,purchase.wedding_id) and m.user_id=auth.uid()
    and m.role='owner' and m.status='active')<>2
  then raise exception 'Combo nu este disponibil pentru acest eveniment.' using errcode='42501'; end if;

 perform 1 from public.weddings w where w.id=p_event for update;
 if exists(select 1 from public.wedly_combo_events where order_id=p_order and wedding_id=p_event)
 then return; end if;
 select coalesce(m.content->>'eventType','wedding') into origin_type from public.wedding_modules m
 where m.wedding_id=purchase.wedding_id and m.module='wedding';
 select coalesce(m.content->>'eventType','wedding') into target_type from public.wedding_modules m
 where m.wedding_id=p_event and m.module='wedding';
 if ((origin_type='wedding' and target_type='baptism') or
     (origin_type='baptism' and target_type='wedding')) is distinct from true
 then raise exception 'Combo include o nuntă și un botez.' using errcode='22023'; end if;
 if exists(select 1 from public.wedly_payment_orders where wedding_id=p_event and status in ('pending','paid'))
    or public.wedly_plan_state(p_event)->>'source' in ('paid','legacy')
 then raise exception 'Evenimentul are deja acces sau o comandă în curs.' using errcode='22023'; end if;
 insert into public.wedly_combo_events(order_id,wedding_id) values(p_order,p_event);
end;
$fn$;
revoke all on function public.wedly_claim_combo_event(uuid,uuid) from public,anon,authenticated;
grant execute on function public.wedly_claim_combo_event(uuid,uuid) to authenticated;

create or replace function public.wedly_plan_state(p_wedding uuid) returns jsonb
language sql stable security definer set search_path='' as $fn$
 select case
  when exists(select 1 from public.wedly_launch_entitlements where wedding_id=p_wedding)
    or exists(select 1 from public.wedly_billing where wedding_id=p_wedding and status='paid')
    then jsonb_build_object('source','legacy')
  when paid.id is not null then jsonb_build_object('source','paid','plan',paid.plan_code,'features',paid.features)
  when combo.id is not null then jsonb_build_object('source','paid','plan',combo.plan_code,'features',combo.features)
  when selected.code is not null then jsonb_build_object('source','selected','plan',selected.code,'features',selected.features)
  else jsonb_build_object('source','unselected','features','{}'::jsonb) end
 from (select 1) base
 left join public.wedly_payment_orders paid on paid.wedding_id=p_wedding and paid.status='paid'
 left join public.wedly_combo_events allocation on allocation.wedding_id=p_wedding
 left join public.wedly_payment_orders combo on combo.id=allocation.order_id and combo.status='paid'
 left join public.wedly_event_plans event_plan on event_plan.wedding_id=p_wedding
 left join public.platform_plan_catalog selected on selected.code=event_plan.plan_code;
$fn$;

-- Checkout should never sell a second order for an event already covered by Combo.
create function public.wedly_guard_combo_double_payment() returns trigger
language plpgsql security definer set search_path='' as $fn$
begin
 if exists(select 1 from public.wedly_combo_events a join public.wedly_payment_orders o on o.id=a.order_id
  where a.wedding_id=new.wedding_id and o.status='paid')
 then raise exception 'Evenimentul este acoperit de Combo.' using errcode='23505'; end if;
 return new;
end;
$fn$;
revoke all on function public.wedly_guard_combo_double_payment() from public,anon,authenticated;
create trigger wedly_combo_payment_guard before insert on public.wedly_payment_orders
 for each row execute function public.wedly_guard_combo_double_payment();

commit;
notify pgrst,'reload schema';
