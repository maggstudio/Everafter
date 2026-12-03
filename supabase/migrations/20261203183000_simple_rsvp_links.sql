begin;

alter table public.rsvp_share_secrets
 add column format text not null default 'digital' check(format in ('digital','simple'));

create function public.wedly_set_rsvp_link_format() returns trigger
language plpgsql security definer set search_path='' as $fn$
begin
 if not public.wedly_plan_allows(new.wedding_id,'guest_rsvp')
 then raise exception 'Upgrade necesar pentru RSVP.' using errcode='42501'; end if;
 if tg_op='UPDATE' and new.token=old.token then return new; end if;
 new.format:=case when public.wedly_plan_allows(new.wedding_id,'invitations')
  and public.wedly_plan_allows(new.wedding_id,'personal_sharing')
  then 'digital' else 'simple' end;
 return new;
end;
$fn$;
revoke all on function public.wedly_set_rsvp_link_format() from public,anon,authenticated;
drop trigger wedly_catalog_share_write on public.rsvp_share_secrets;
create trigger wedly_catalog_share_write before insert or update on public.rsvp_share_secrets
 for each row execute function public.wedly_set_rsvp_link_format();

create or replace function public.rsvp_share_link(p_wedding uuid,p_guest_id text,p_guest_name text)
returns text language plpgsql security definer set search_path='' as $fn$
begin
 if not public.wedly_plan_allows(p_wedding,'guest_rsvp')
 then raise exception 'Upgrade necesar pentru RSVP.' using errcode='42501'; end if;
 return public.wedly_rsvp_share_link_core(p_wedding,p_guest_id,p_guest_name);
end;
$fn$;

create function public.wedly_public_simple_rsvp(p_token text) returns jsonb
language sql stable security definer set search_path='' as $fn$
 select jsonb_build_object('simple',true,
  'eventName',case when m.content->>'eventType'='baptism'
    then coalesce(nullif('Botezul lui '||nullif(m.content->>'childName',''),''),'Botez')
    else nullif(concat_ws(' și ',nullif(m.content->>'first',''),nullif(m.content->>'second','')),'') end,
  'isoDate',m.content->>'date','city',m.content->>'city')
 from public.rsvp_share_secrets s
 join public.wedding_modules m on m.wedding_id=s.wedding_id and m.module='wedding'
 where s.token=p_token and length(p_token)<=512
 and public.wedly_plan_allows(s.wedding_id,'guest_rsvp')
 and (s.format='simple' or not public.wedly_plan_allows(s.wedding_id,'invitations')
      or not public.wedly_plan_allows(s.wedding_id,'personal_sharing'))
 and exists(select 1 from public.event_rsvp r where r.wedding_id=s.wedding_id and r.guest_id=s.guest_id
  and r.revoked_at is null and r.responded_at is null and r.expires_at>now())
 limit 1;
$fn$;
revoke all on function public.wedly_public_simple_rsvp(text) from public,anon,authenticated;
grant execute on function public.wedly_public_simple_rsvp(text) to anon,authenticated;

create or replace function public.wedly_public_invitation_context(p_token text) returns jsonb
language sql stable security definer set search_path='' as $context$
 select jsonb_build_object('weddingId',s.wedding_id,'wedding',m.content)
 from public.rsvp_share_secrets s
 join public.wedding_modules m on m.wedding_id=s.wedding_id and m.module='wedding'
 where s.token=p_token and length(p_token)<=512
 and s.format='digital'
 and public.wedly_plan_allows(s.wedding_id,'guest_rsvp')
 and public.wedly_plan_allows(s.wedding_id,'invitations')
 and public.wedly_plan_allows(s.wedding_id,'personal_sharing')
 and exists(select 1 from public.event_rsvp r where r.wedding_id=s.wedding_id and r.guest_id=s.guest_id and r.revoked_at is null and r.responded_at is null and r.expires_at>now())
 limit 1;
$context$;

commit;
notify pgrst,'reload schema';
