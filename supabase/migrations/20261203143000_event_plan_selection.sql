begin;

-- Keep launch access for events already created. New events use the catalog.
update public.wedly_launch_policy set closed_at=now() where singleton and closed_at is null;
update public.platform_plan_catalog set enabled=true where code in ('free','plus','premium');

-- Fill in the original starter catalog only if its features were never customized.
update public.platform_plan_catalog set features='{"planning":true,"tasks":true,"guests":true,"calendar":true}'
where code='free' and features='{"planning":true,"guest_rsvp":true,"personal_sharing":true}';
update public.platform_plan_catalog set features='{"planning":true,"tasks":true,"guests":true,"calendar":true,"guest_rsvp":true,"personal_sharing":true,"budget":true,"vendors":true,"invitations":true,"seating":true,"push":true,"advanced_reminders":true,"daily_digest":true}'
where code='plus' and features='{"daily_digest":true,"advanced_reminders":true}';
update public.platform_plan_catalog set features='{"planning":true,"tasks":true,"guests":true,"calendar":true,"guest_rsvp":true,"personal_sharing":true,"budget":true,"vendors":true,"invitations":true,"seating":true,"push":true,"advanced_reminders":true,"daily_digest":true,"reception":true,"gifts":true,"team":true,"activity":true}'
where code='premium' and features='{"daily_digest":true,"advanced_reminders":true,"platform_invitation_emails":true}';

create table public.wedly_event_plans (
 wedding_id uuid primary key references public.weddings(id) on delete cascade,
 plan_code text not null references public.platform_plan_catalog(code),
 selected_at timestamptz not null default now()
);
alter table public.wedly_event_plans enable row level security;
revoke all on public.wedly_event_plans from public,anon,authenticated;

create function public.wedly_plan_rank(p_code text) returns integer
language sql immutable set search_path='' as $fn$
 select case p_code when 'free' then 1 when 'plus' then 2 when 'premium' then 3 else 4 end;
$fn$;

create function public.wedly_public_plans()
returns table(code text,label text,price_ron integer,features jsonb)
language sql stable security definer set search_path='' as $fn$
 select p.code,p.label,p.price_ron,p.features
 from public.platform_plan_catalog p where p.enabled
 order by public.wedly_plan_rank(p.code),p.price_ron,p.code;
$fn$;

create function public.wedly_plan_state(p_wedding uuid) returns jsonb
language sql stable security definer set search_path='' as $fn$
 select case
  when exists(select 1 from public.wedly_launch_entitlements where wedding_id=p_wedding)
    or exists(select 1 from public.wedly_billing where wedding_id=p_wedding and status='paid')
    then jsonb_build_object('source','legacy')
  when paid.id is not null then jsonb_build_object('source','paid','plan',paid.plan_code,'features',paid.features)
  when selected.code is not null then jsonb_build_object('source','selected','plan',selected.code,'features',selected.features)
  else jsonb_build_object('source','unselected','features','{}'::jsonb) end
 from (select 1) base
 left join public.wedly_payment_orders paid on paid.wedding_id=p_wedding and paid.status='paid'
 left join public.wedly_event_plans event_plan on event_plan.wedding_id=p_wedding
 left join public.platform_plan_catalog selected on selected.code=event_plan.plan_code;
$fn$;

create function public.wedly_current_plan(p_wedding uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $fn$
begin
 if auth.uid() is null or not exists(select 1 from public.wedding_members m
   where m.wedding_id=p_wedding and m.user_id=auth.uid() and m.status='active')
 then raise exception 'Access denied' using errcode='42501'; end if;
 return public.wedly_plan_state(p_wedding)||jsonb_build_object('owner',exists(
  select 1 from public.wedding_members m where m.wedding_id=p_wedding
   and m.user_id=auth.uid() and m.status='active' and m.role='owner'
 ));
end;
$fn$;

create function public.wedly_plan_allows(p_wedding uuid,p_feature text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select coalesce(state->>'source'='legacy' or state->'features'->p_feature='true'::jsonb,false)
 from public.wedly_plan_state(p_wedding) state;
$fn$;

create function public.wedly_choose_free_plan(p_wedding uuid,p_plan text) returns void
language plpgsql security definer set search_path='' as $fn$
declare current_plan jsonb; target public.platform_plan_catalog;
begin
 if auth.uid() is null or not exists(select 1 from public.wedding_members m
   where m.wedding_id=p_wedding and m.user_id=auth.uid() and m.status='active' and m.role='owner')
 then raise exception 'Access denied' using errcode='42501'; end if;
 perform 1 from public.weddings where id=p_wedding for update;
 current_plan:=public.wedly_plan_state(p_wedding);
 if current_plan->>'plan'=p_plan then return; end if;
 if current_plan->>'source' not in ('selected','unselected') then
  raise exception 'Evenimentul are deja acces acordat.' using errcode='22023';
 end if;
 select p.* into target from public.platform_plan_catalog p
  where p.code=p_plan and p.enabled and p.price_ron=0 for share;
 if not found then raise exception 'Pachetul nu este disponibil la 0 lei.' using errcode='22023'; end if;
 if current_plan->>'source'='selected' and
   (public.wedly_plan_rank(p_plan)<public.wedly_plan_rank(current_plan->>'plan')
    or exists(select 1 from jsonb_each(current_plan->'features') f
     where f.value='true'::jsonb and target.features->f.key is distinct from 'true'::jsonb))
 then raise exception 'Alege un pachet care păstrează funcțiile actuale.' using errcode='22023'; end if;
 insert into public.wedly_event_plans(wedding_id,plan_code) values(p_wedding,p_plan)
 on conflict (wedding_id) do update set plan_code=excluded.plan_code,selected_at=now();
end;
$fn$;

create function public.wedly_create_event_with_plan(p_plan text,p_type text,p_first text,p_second text,p_date date,p_city text,p_child_name text,p_godparents text,p_elders text,p_accepted boolean,p_bride_parents text,p_groom_parents text,p_pairs text[],p_wedding_elders text) returns uuid
language plpgsql security definer set search_path='' as $fn$
declare event_id uuid;
begin
 event_id:=public.wedly_create_event_with_family(p_type,p_first,p_second,p_date,p_city,p_child_name,p_godparents,p_elders,p_accepted,p_bride_parents,p_groom_parents,p_pairs,p_wedding_elders);
 perform public.wedly_choose_free_plan(event_id,p_plan);
 return event_id;
end;
$fn$;

create function public.wedly_admin_set_plan_visible(p_code text,p_enabled boolean) returns boolean
language plpgsql security definer set search_path='' as $fn$
begin
 if public.wedly_platform_admin() is distinct from true then raise exception 'Access denied' using errcode='42501'; end if;
 if p_enabled is null then return false; end if;
 update public.platform_plan_catalog set enabled=p_enabled,updated_at=now() where code=p_code;
 return found;
end;
$fn$;

revoke all on function public.wedly_plan_state(uuid),public.wedly_plan_allows(uuid,text),
 public.wedly_current_plan(uuid),public.wedly_choose_free_plan(uuid,text),
 public.wedly_create_event_with_plan(text,text,text,text,date,text,text,text,text,boolean,text,text,text[],text),
 public.wedly_admin_set_plan_visible(text,boolean),public.wedly_public_plans() from public,anon,authenticated;
grant execute on function public.wedly_public_plans() to anon,authenticated;
grant execute on function public.wedly_current_plan(uuid),public.wedly_choose_free_plan(uuid,text),
 public.wedly_create_event_with_plan(text,text,text,text,date,text,text,text,text,boolean,text,text,text[],text),
 public.wedly_admin_set_plan_visible(text,boolean) to authenticated;
grant execute on function public.wedly_plan_allows(uuid,text) to service_role;

-- Apply entitlement checks in addition to the existing membership/permission policies.
create function public.wedly_module_within_plan(p_wedding uuid,p_module text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select exists(select 1 from public.wedding_members m where m.wedding_id=p_wedding
  and m.user_id=auth.uid() and m.status='active') and case p_module
 when 'tasks' then public.wedly_plan_allows(p_wedding,'tasks')
 when 'expenses' then public.wedly_plan_allows(p_wedding,'budget')
 when 'guests' then public.wedly_plan_allows(p_wedding,'guests')
 when 'vendors' then public.wedly_plan_allows(p_wedding,'vendors')
 when 'calendar' then public.wedly_plan_allows(p_wedding,'calendar')
 when 'event_planning' then public.wedly_plan_allows(p_wedding,'planning')
 when 'invitation_design' then public.wedly_plan_allows(p_wedding,'invitations')
 when 'seating_tables' then public.wedly_plan_allows(p_wedding,'seating')
 when 'reception_settings' then public.wedly_plan_allows(p_wedding,'reception')
 when 'guest_gifts' then public.wedly_plan_allows(p_wedding,'gifts')
 when 'activity_log' then public.wedly_plan_allows(p_wedding,'activity')
 when 'push_settings' then public.wedly_plan_allows(p_wedding,'push')
 when 'daily_digest' then public.wedly_plan_allows(p_wedding,'daily_digest')
 else true end;
$fn$;
revoke all on function public.wedly_module_within_plan(uuid,text) from public,anon,authenticated;
grant execute on function public.wedly_module_within_plan(uuid,text) to authenticated;
create policy wedly_catalog_modules on public.wedding_modules
 as restrictive for all to authenticated
 using (public.wedly_module_within_plan(wedding_id,module))
 with check (public.wedly_module_within_plan(wedding_id,module));

-- Shared wedding/guest documents also contain independently gated features.
create function public.wedly_guard_module_features() returns trigger
language plpgsql security invoker set search_path='' as $fn$
declare before_content jsonb:='{}'::jsonb; after_content jsonb:=new.content::jsonb;
begin
 if current_user<>'authenticated' then return new; end if;
 if tg_op='UPDATE' then
  before_content:=old.content::jsonb;
 else
  select m.content::jsonb into before_content from public.wedding_modules m
   where m.wedding_id=new.wedding_id and m.module=new.module;
 end if;
 if new.module='wedding' then
  if not public.wedly_module_within_plan(new.wedding_id,'event_planning') and exists(
   select 1 from jsonb_each(after_content) field
   where field.key in ('first','second','date','city','eventType','childName','godparents',
    'weddingGodparents','brideParents','groomParents','childGrandparents','venues','guestEstimate','budget')
   and field.value is distinct from before_content->field.key
   and not (before_content->field.key is null and field.value in ('""'::jsonb,'null'::jsonb))
  ) then raise exception 'Upgrade necesar pentru configurarea evenimentului.' using errcode='42501'; end if;
  if before_content->'invitationDesign' is distinct from after_content->'invitationDesign'
     and not public.wedly_module_within_plan(new.wedding_id,'invitation_design') then
   raise exception 'Upgrade necesar pentru invitații digitale.' using errcode='42501';
  end if;
  if before_content->'seatingTables' is distinct from after_content->'seatingTables'
     and not public.wedly_module_within_plan(new.wedding_id,'seating_tables') then
   raise exception 'Upgrade necesar pentru planul meselor.' using errcode='42501';
  end if;
  if (before_content->'reception' is distinct from after_content->'reception'
     or before_content->'receptionPosterModel' is distinct from after_content->'receptionPosterModel')
     and not public.wedly_module_within_plan(new.wedding_id,'reception_settings') then
   raise exception 'Upgrade necesar pentru recepție.' using errcode='42501';
  end if;
 elsif new.module='guests' and not public.wedly_module_within_plan(new.wedding_id,'guest_gifts') then
  if exists(
   select 1 from jsonb_array_elements(coalesce(after_content,'[]'::jsonb)) updated
   left join jsonb_array_elements(case when jsonb_typeof(before_content)='array'
    then before_content else '[]'::jsonb end) prior on prior->>'id'=updated->>'id'
   where updated->'giftAmount' is distinct from prior->'giftAmount'
      or updated->'giftCurrency' is distinct from prior->'giftCurrency'
  ) then raise exception 'Upgrade necesar pentru evidența darului.' using errcode='42501'; end if;
 end if;
 return new;
end;
$fn$;
create trigger wedly_module_feature_guard before insert or update on public.wedding_modules
 for each row execute function public.wedly_guard_module_features();

create policy wedly_catalog_checkins on public.wedly_checkins as restrictive for select to authenticated
 using (public.wedly_module_within_plan(wedding_id,'reception_settings'));
create policy wedly_catalog_activity on public.wedly_activity as restrictive for select to authenticated
 using (public.wedly_module_within_plan(wedding_id,'activity_log'));
create policy wedly_catalog_push on public.wedly_push_preferences as restrictive for all to authenticated
 using (public.wedly_module_within_plan(wedding_id,'push_settings'))
 with check (
  public.wedly_module_within_plan(wedding_id,'push_settings')
  and (not coalesce(digest,false) or public.wedly_module_within_plan(wedding_id,'daily_digest'))
 );

-- These privileged write paths bypass RLS. Check their event before accepting the action.
create function public.wedly_guard_feature_write() returns trigger
language plpgsql security definer set search_path='' as $fn$
begin
 if not public.wedly_plan_allows(new.wedding_id,tg_argv[0]) then
  raise exception 'Upgrade necesar pentru această funcție.' using errcode='42501';
 end if;
 if tg_nargs>1 and not public.wedly_plan_allows(new.wedding_id,tg_argv[1]) then
  raise exception 'Upgrade necesar pentru această funcție.' using errcode='42501';
 end if;
 return new;
end;
$fn$;
revoke all on function public.wedly_guard_feature_write() from public,anon,authenticated;
create trigger wedly_catalog_checkin_write before insert on public.wedly_checkins
 for each row execute function public.wedly_guard_feature_write('reception');
create trigger wedly_catalog_rsvp_write before insert or update on public.event_rsvp
 for each row when (new.revoked_at is null) execute function public.wedly_guard_feature_write('guest_rsvp');
create trigger wedly_catalog_share_write before insert or update on public.rsvp_share_secrets
 for each row execute function public.wedly_guard_feature_write('personal_sharing','invitations');

-- Keep legacy function bodies and token semantics behind entitlement checks.
alter function public.rsvp_list(uuid) rename to wedly_rsvp_list_core;
revoke all on function public.wedly_rsvp_list_core(uuid) from public,anon,authenticated;
create function public.rsvp_list(p_wedding uuid)
returns table(id uuid,guest_id text,guest_name text,status text,party_size integer,dietary_notes text,expires_at timestamptz,revoked_at timestamptz,responded_at timestamptz)
language plpgsql security definer set search_path='' as $fn$
begin
 if not public.wedly_plan_allows(p_wedding,'guest_rsvp')
 then raise exception 'Upgrade necesar pentru RSVP.' using errcode='42501'; end if;
 return query select * from public.wedly_rsvp_list_core(p_wedding);
end;
$fn$;
revoke all on function public.rsvp_list(uuid) from public,anon,authenticated;
grant execute on function public.rsvp_list(uuid) to authenticated;

alter function public.rsvp_share_link(uuid,text,text) rename to wedly_rsvp_share_link_core;
revoke all on function public.wedly_rsvp_share_link_core(uuid,text,text) from public,anon,authenticated;
create function public.rsvp_share_link(p_wedding uuid,p_guest_id text,p_guest_name text)
returns text language plpgsql security definer set search_path='' as $fn$
begin
 if not (public.wedly_plan_allows(p_wedding,'guest_rsvp')
   and public.wedly_plan_allows(p_wedding,'personal_sharing')
   and public.wedly_plan_allows(p_wedding,'invitations'))
 then raise exception 'Upgrade necesar pentru partajarea invitației.' using errcode='42501'; end if;
 return public.wedly_rsvp_share_link_core(p_wedding,p_guest_id,p_guest_name);
end;
$fn$;
revoke all on function public.rsvp_share_link(uuid,text,text) from public,anon,authenticated;
grant execute on function public.rsvp_share_link(uuid,text,text) to authenticated;

commit;
notify pgrst,'reload schema';
