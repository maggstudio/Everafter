begin;

-- Serialize the one-time assignment with event creation.
lock table public.weddings in share row exclusive mode;
update public.platform_plan_catalog set label='Extra',updated_at=now() where code='plus';

insert into public.wedly_event_plans(wedding_id,plan_code)
select w.id,'premium' from public.weddings w
on conflict(wedding_id) do update set plan_code=excluded.plan_code,selected_at=now()
where wedly_event_plans.plan_code is distinct from excluded.plan_code;

-- Existing paid orders and purchased Combo slots remain authoritative.
create or replace function public.wedly_plan_state(p_wedding uuid) returns jsonb
language sql stable security definer set search_path='' as $fn$
 select case
  when paid.id is not null then jsonb_build_object('source','paid','plan',paid.plan_code,'features',paid.features)
  when combo.id is not null then jsonb_build_object('source','paid','plan',combo.plan_code,'features',combo.features)
  when selected.code is not null then jsonb_build_object('source','selected','plan',selected.code,'features',selected.features)
  when exists(select 1 from public.wedly_launch_entitlements where wedding_id=p_wedding)
    or exists(select 1 from public.wedly_billing where wedding_id=p_wedding and status='paid')
    then jsonb_build_object('source','legacy')
  else jsonb_build_object('source','unselected','features','{}'::jsonb) end
 from (select 1) base
 left join public.wedly_payment_orders paid on paid.wedding_id=p_wedding and paid.status='paid'
 left join public.wedly_combo_events allocation on allocation.wedding_id=p_wedding
 left join public.wedly_payment_orders combo on combo.id=allocation.order_id and combo.status='paid'
 left join public.wedly_event_plans event_plan on event_plan.wedding_id=p_wedding
 left join public.platform_plan_catalog selected on selected.code=event_plan.plan_code;
$fn$;

create function public.wedly_event_plan_labels(p_events uuid[])
returns table(wedding_id uuid,plan_label text)
language sql stable security definer set search_path='' as $fn$
 select m.wedding_id,case
  when p.state->>'source'='legacy' then 'Premium'
  else coalesce(c.label,p.state->>'plan') end
 from public.wedding_members m
 cross join lateral (select public.wedly_plan_state(m.wedding_id) state) p
 left join public.platform_plan_catalog c on c.code=p.state->>'plan'
 where m.user_id=auth.uid() and m.status='active' and m.wedding_id=any(p_events);
$fn$;
revoke all on function public.wedly_event_plan_labels(uuid[]) from public,anon,authenticated;
grant execute on function public.wedly_event_plan_labels(uuid[]) to authenticated;

commit;
notify pgrst,'reload schema';
