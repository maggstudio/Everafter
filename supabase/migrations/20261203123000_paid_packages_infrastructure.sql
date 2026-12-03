-- Requires platform_admin.sql, plan_catalog_editor.sql, launch_entitlements.sql,
-- and the platform_discount_codes migration. This does not open checkout.
begin;

create table public.wedly_payment_orders (
 id uuid primary key default gen_random_uuid(),
 wedding_id uuid not null references public.weddings(id) on delete cascade,
 request_key uuid not null,
 plan_code text not null,
 plan_label text not null,
 features jsonb not null,
 provider text not null check (provider in ('stripe','netopia','internal')),
 status text not null default 'pending' check (status in ('pending','paid','cancelled','refunded')),
 currency text not null default 'ron' check (currency='ron'),
 subtotal_bani integer not null check (subtotal_bani>0),
 total_bani integer not null check (total_bani between 0 and subtotal_bani),
 discount_code text,
 discount_percent integer not null default 0 check (discount_percent between 0 and 100),
 checkout_ref text,
 payment_ref text,
 billing_details jsonb not null check (jsonb_typeof(billing_details)='object'),
 created_at timestamptz not null default now(),
 paid_at timestamptz,
 unique (wedding_id,request_key),
 unique (provider,checkout_ref),
 unique (provider,payment_ref)
);
-- One package per event for the initial sales model. Prevent concurrent purchases.
create unique index wedly_payment_orders_open_event
 on public.wedly_payment_orders(wedding_id) where status in ('pending','paid');

create table public.wedly_invoice_jobs (
 order_id uuid primary key references public.wedly_payment_orders(id) on delete cascade,
 status text not null default 'pending' check (status in ('pending','processing','issued','review')),
 invoice_ref text,
 claimed_at timestamptz,
 issued_at timestamptz,
 last_error_code text,
 created_at timestamptz not null default now(),
 check ((status='issued') = (invoice_ref is not null))
);
create index wedly_invoice_jobs_pending on public.wedly_invoice_jobs(created_at,order_id) where status='pending';

alter table public.wedly_payment_orders enable row level security;
alter table public.wedly_invoice_jobs enable row level security;
revoke all on public.wedly_payment_orders,public.wedly_invoice_jobs from public,anon,authenticated;
grant select on public.wedly_payment_orders,public.wedly_invoice_jobs to service_role;

-- The future checkout endpoint supplies p_actor from a verified Supabase session.
-- Pricing and discounts are evaluated in the database, never supplied by the browser.
create function public.wedly_prepare_payment_order(
 p_actor uuid,p_wedding uuid,p_plan text,p_provider text,p_request_key uuid,
 p_discount text,p_billing_details jsonb
) returns setof public.wedly_payment_orders
language plpgsql security definer set search_path=''
as $$
declare
 plan public.platform_plan_catalog;
 coupon public.platform_discount_codes;
 existing public.wedly_payment_orders;
 normalized text := nullif(upper(btrim(p_discount) collate "C"),'');
 subtotal integer;
 total integer;
begin
 if p_actor is null or not exists(
  select 1 from public.wedding_members m where m.wedding_id=p_wedding
  and m.user_id=p_actor and m.role='owner' and m.status='active'
 ) then raise exception 'Access denied' using errcode='42501'; end if;
 if p_provider is null or p_provider not in ('stripe','netopia') or p_request_key is null
    or jsonb_typeof(p_billing_details) is distinct from 'object'
    or octet_length(p_billing_details::text)>8192 then
  raise exception 'Invalid order input' using errcode='22023';
 end if;

 -- Serialize order preparation for this event, including duplicate requests.
 perform 1 from public.weddings w where w.id=p_wedding for update;
 if not found then raise exception 'Event not found' using errcode='P0002'; end if;
 select o.* into existing from public.wedly_payment_orders o
 where o.wedding_id=p_wedding and o.request_key=p_request_key;
 if found then
  if existing.plan_code is distinct from p_plan
     or (existing.provider<>p_provider and existing.provider<>'internal')
     or existing.discount_code is distinct from normalized
     or existing.billing_details is distinct from p_billing_details then
   raise exception 'Order request mismatch' using errcode='22023';
  end if;
  return next existing;
  return;
 end if;

 if exists(select 1 from public.wedly_launch_entitlements e where e.wedding_id=p_wedding)
    or exists(select 1 from public.wedly_billing b where b.wedding_id=p_wedding and b.status='paid') then
  raise exception 'Event already has access' using errcode='23505';
 end if;
 select p.* into plan from public.platform_plan_catalog p
 where p.code=p_plan and p.enabled and p.price_ron between 1 and 100000;
 if not found then raise exception 'Package is unavailable' using errcode='22023'; end if;
 if normalized is not null then
  select d.* into coupon from public.platform_discount_codes d where d.code=normalized and d.active;
  if not found then raise exception 'Invalid discount code' using errcode='22023'; end if;
 end if;
 subtotal:=plan.price_ron*100;
 total:=subtotal-(subtotal*coalesce(coupon.percent_off,0)+50)/100;

 return query insert into public.wedly_payment_orders (
  wedding_id,request_key,plan_code,plan_label,features,provider,status,
  subtotal_bani,total_bani,discount_code,discount_percent,billing_details,paid_at
 ) values (
  p_wedding,p_request_key,plan.code,plan.label,plan.features,
  case when total=0 then 'internal' else p_provider end,
  case when total=0 then 'paid' else 'pending' end,
  subtotal,total,normalized,coalesce(coupon.percent_off,0),p_billing_details,
  case when total=0 then now() else null end
 ) returning *;
end;
$$;

-- Bind an externally created checkout before letting the customer use its URL.
create function public.wedly_bind_payment_checkout(p_order uuid,p_provider text,p_checkout_ref text)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if length(btrim(coalesce(p_checkout_ref,''))) not between 1 and 255 then return false; end if;
 update public.wedly_payment_orders o set checkout_ref=p_checkout_ref
 where o.id=p_order and o.provider=p_provider and o.status='pending'
 and (o.checkout_ref is null or o.checkout_ref=p_checkout_ref);
 return found;
end;
$$;

-- Call only after provider signature verification (and API verification where required).
-- Repeated callbacks do not create another access grant or invoice job.
create function public.wedly_settle_payment_order(
 p_order uuid,p_provider text,p_checkout_ref text,p_payment_ref text,p_amount_bani integer,p_currency text
) returns boolean language plpgsql security definer set search_path=''
as $$
declare premise public.wedly_payment_orders;
begin
 if p_provider is null or p_provider not in ('stripe','netopia')
    or length(btrim(coalesce(p_payment_ref,''))) not between 1 and 255 then return false; end if;
 select o.* into premise from public.wedly_payment_orders o where o.id=p_order for update;
 if not found or premise.provider is distinct from p_provider or premise.checkout_ref is null
    or premise.checkout_ref is distinct from p_checkout_ref or premise.total_bani is distinct from p_amount_bani
    or premise.currency is distinct from p_currency then return false; end if;
 if premise.status in ('paid','refunded') then return premise.payment_ref=p_payment_ref; end if;
 if premise.status<>'pending' then return false; end if;

 update public.wedly_payment_orders set status='paid',paid_at=now(),payment_ref=p_payment_ref where id=p_order;
 insert into public.wedly_invoice_jobs(order_id) values(p_order) on conflict do nothing;
 return true;
end;
$$;

-- Use 'cancelled' only after confirmed checkout expiry/cancellation at the provider.
-- Use 'refunded' only for a verified full refund. Accounting corrections stay in FGO.
create function public.wedly_close_payment_order(p_order uuid,p_provider text,p_checkout_ref text,p_status text)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if p_provider is null or p_provider not in ('stripe','netopia') then return false; end if;
 update public.wedly_payment_orders o set status=p_status
 where o.id=p_order and o.provider=p_provider and o.checkout_ref is not distinct from p_checkout_ref
 and ((p_status='cancelled' and o.status in ('pending','cancelled'))
   or (p_status='refunded' and o.status in ('paid','refunded') and o.checkout_ref is not null));
 return found;
end;
$$;

-- FGO worker: claim once. Ambiguous outcomes require reconciliation, not automatic reissue.
create function public.wedly_claim_invoice_jobs(p_limit integer default 10)
returns setof public.wedly_invoice_jobs language sql security definer set search_path=''
as $$
 with batch as (
  select j.order_id from public.wedly_invoice_jobs j
  join public.wedly_payment_orders o on o.id=j.order_id
  where j.status='pending' and o.status='paid'
  order by j.created_at,j.order_id limit greatest(1,least(coalesce(p_limit,10),50))
  for update of j skip locked
 )
 update public.wedly_invoice_jobs j set status='processing',claimed_at=now()
 from batch where j.order_id=batch.order_id returning j.*;
$$;

create function public.wedly_resolve_invoice_job(
 p_order uuid,p_invoice_ref text,p_error_code text
) returns boolean language plpgsql security definer set search_path=''
as $$
declare ref text:=nullif(btrim(p_invoice_ref),'');
begin
 if length(coalesce(ref,''))>255
    or (ref is null and (p_error_code is null or p_error_code !~ '^[A-Za-z0-9_-]{1,80}$')) then return false; end if;
 update public.wedly_invoice_jobs j
 set status=case when ref is null then 'review' else 'issued' end,
     invoice_ref=ref,issued_at=case when ref is not null then now() else null end,
     last_error_code=case when ref is null then p_error_code else null end
 where j.order_id=p_order and j.status in ('processing','review');
 return found;
end;
$$;

-- Keeps private customer data out of dashboard responses.
create function public.wedly_event_package_access(p_wedding uuid)
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare paid public.wedly_payment_orders;
begin
 if auth.uid() is null or not exists(select 1 from public.wedding_members m
  where m.wedding_id=p_wedding and m.user_id=auth.uid() and m.status='active'
 ) then raise exception 'Access denied' using errcode='42501'; end if;
 if public.wedly_has_launch_access(p_wedding) then return jsonb_build_object('source','launch'); end if;
 select o.* into paid from public.wedly_payment_orders o where o.wedding_id=p_wedding and o.status='paid';
 if found then return jsonb_build_object('source','paid','plan',paid.plan_code,'features',paid.features); end if;
 if exists(select 1 from public.wedly_billing b where b.wedding_id=p_wedding and b.status='paid') then
  return jsonb_build_object('source','legacy_paid');
 end if;
 return jsonb_build_object('source','free');
end;
$$;

revoke all on function public.wedly_event_package_access(uuid) from public,anon,authenticated;
grant execute on function public.wedly_event_package_access(uuid) to authenticated;

revoke all on function public.wedly_prepare_payment_order(uuid,uuid,text,text,uuid,text,jsonb),
 public.wedly_bind_payment_checkout(uuid,text,text),
 public.wedly_settle_payment_order(uuid,text,text,text,integer,text),
 public.wedly_close_payment_order(uuid,text,text,text),
 public.wedly_claim_invoice_jobs(integer),
 public.wedly_resolve_invoice_job(uuid,text,text) from public,anon,authenticated;
grant execute on function public.wedly_prepare_payment_order(uuid,uuid,text,text,uuid,text,jsonb),
 public.wedly_bind_payment_checkout(uuid,text,text),
 public.wedly_settle_payment_order(uuid,text,text,text,integer,text),
 public.wedly_close_payment_order(uuid,text,text,text),
 public.wedly_claim_invoice_jobs(integer),
 public.wedly_resolve_invoice_job(uuid,text,text) to service_role;

create function public.wedly_list_sellable_plans()
returns table(code text,label text,price_bani integer,features jsonb)
language sql stable security definer set search_path=''
as $$
 select p.code,p.label,p.price_ron*100,p.features
 from public.platform_plan_catalog p
 where p.enabled and p.price_ron between 1 and 100000
 order by p.price_ron,p.code;
$$;
revoke all on function public.wedly_list_sellable_plans() from public,anon,authenticated;
grant execute on function public.wedly_list_sellable_plans() to service_role;

-- Mark paid plans sellable in the catalog without turning on the checkout route.
create function public.wedly_admin_set_paid_plan_enabled(p_code text,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if public.wedly_platform_admin() is distinct from true then
  raise exception 'Access denied' using errcode='42501';
 end if;
 if p_enabled is null then return false; end if;
 update public.platform_plan_catalog p set enabled=p_enabled,updated_at=now()
 where p.code=p_code and p.price_ron>0;
 return found;
end;
$$;
revoke all on function public.wedly_admin_set_paid_plan_enabled(text,boolean) from public,anon,authenticated;
grant execute on function public.wedly_admin_set_paid_plan_enabled(text,boolean) to authenticated;

commit;
notify pgrst,'reload schema';
