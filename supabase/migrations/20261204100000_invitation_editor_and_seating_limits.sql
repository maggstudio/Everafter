begin;

-- Catalog entries describe sharing and the unrestricted table allowance.
update public.platform_plan_catalog set features=features||case code
 when 'free' then '{"invitations":false,"seating":false}'::jsonb
 when 'plus' then '{"invitations":false,"seating":true}'::jsonb
 when 'premium' then '{"invitations":true,"guest_rsvp":true,"personal_sharing":true,"seating":true}'::jsonb
 end,updated_at=now() where code in ('free','plus','premium');

create or replace function public.wedly_plan_allows(p_wedding uuid,p_feature text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select coalesce(case
  when state->>'source'='legacy' then true
  when p_feature='invitations' then state->>'plan' in ('premium','combo')
  when p_feature='seating' and state->>'plan' in ('free','plus','premium','combo') then state->>'plan'<>'free'
  else state->'features'->p_feature='true'::jsonb end,false)
 from public.wedly_plan_state(p_wedding) state;
$fn$;

create or replace function public.wedly_module_within_plan(p_wedding uuid,p_module text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select exists(select 1 from public.wedding_members m where m.wedding_id=p_wedding
  and m.user_id=auth.uid() and m.status='active') and case p_module
 when 'tasks' then public.wedly_plan_allows(p_wedding,'tasks')
 when 'expenses' then public.wedly_plan_allows(p_wedding,'budget')
 when 'guests' then public.wedly_plan_allows(p_wedding,'guests')
 when 'vendors' then public.wedly_plan_allows(p_wedding,'vendors')
 when 'calendar' then public.wedly_plan_allows(p_wedding,'calendar')
 when 'event_planning' then public.wedly_plan_allows(p_wedding,'planning')
 when 'invitation_design' then public.wedly_plan_state(p_wedding)->>'source' <> 'unselected'
 when 'seating_tables' then public.wedly_plan_state(p_wedding)->>'source' <> 'unselected'
 when 'unlimited_seating' then public.wedly_plan_allows(p_wedding,'seating')
 when 'reception_settings' then public.wedly_plan_allows(p_wedding,'reception')
 when 'guest_gifts' then public.wedly_plan_allows(p_wedding,'gifts')
 when 'activity_log' then public.wedly_plan_allows(p_wedding,'activity')
 when 'push_settings' then public.wedly_plan_allows(p_wedding,'push')
 when 'daily_digest' then public.wedly_plan_allows(p_wedding,'daily_digest')
 else true end;
$fn$;

create or replace function public.wedly_guard_module_features() returns trigger
language plpgsql security invoker set search_path='' as $fn$
declare before_content jsonb:='{}'::jsonb; after_content jsonb:=new.content::jsonb; previous_tables integer; next_tables integer;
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
  if before_content->'seatingTables' is distinct from after_content->'seatingTables' then
   if not public.wedly_module_within_plan(new.wedding_id,'seating_tables') then
    raise exception 'Alege un pachet pentru planul meselor.' using errcode='42501';
   end if;
   if jsonb_typeof(after_content->'seatingTables') not in ('array','null') then
    raise exception 'Lista meselor este invalidă.' using errcode='22023';
   end if;
   previous_tables:=case when jsonb_typeof(before_content->'seatingTables')='array'
    then jsonb_array_length(before_content->'seatingTables') else 0 end;
   next_tables:=case when jsonb_typeof(after_content->'seatingTables')='array'
    then jsonb_array_length(after_content->'seatingTables') else 0 end;
   if next_tables>3 and next_tables>previous_tables
    and not public.wedly_module_within_plan(new.wedding_id,'unlimited_seating') then
    raise exception 'Pachetul Free permite maximum 3 mese. Treci la WEDLY Extra pentru mai multe.' using errcode='42501';
   end if;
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

-- Bind old signed previews to the same entitlement as live invitation links.
create function public.wedly_digital_rsvp_allowed(p_token text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select exists(
  select 1 from public.event_rsvp r
  where p_token ~ '^[0-9a-f]{64}$' and r.token_hash=encode(extensions.digest(p_token,'sha256'),'hex')
  and r.revoked_at is null and r.responded_at is null and r.expires_at>now()
  and public.wedly_plan_allows(r.wedding_id,'invitations')
  and public.wedly_plan_allows(r.wedding_id,'guest_rsvp')
  and public.wedly_plan_allows(r.wedding_id,'personal_sharing')
 );
$fn$;
revoke all on function public.wedly_digital_rsvp_allowed(text) from public,anon,authenticated;
grant execute on function public.wedly_digital_rsvp_allowed(text) to anon,authenticated;

commit;
notify pgrst,'reload schema';
