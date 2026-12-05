begin;

-- Encode 60 bits from the existing secret. The printable code remains stable
-- while the invitation is valid, and old links still use the original token.
create function public.wedly_vendor_short_code(p_token uuid) returns text
language sql immutable strict set search_path='' as $fn$
 with digest(bits) as (
  select ('x'||substr(encode(sha256(uuid_send(p_token)),'hex'),1,15))::bit(60)
 )
 select string_agg(substr('0123456789ABCDEFGHJKMNPQRSTVWXYZ',
  substring(d.bits from (i-1)*5+1 for 5)::integer+1,1),'' order by i)
 from digest d cross join generate_series(1,12) i;
$fn$;

create function public.wedly_admin_vendor_short_code() returns text
language plpgsql stable security definer set search_path='' as $fn$
declare code text;
begin
 code:=public.wedly_vendor_short_code(public.wedly_admin_vendor_invite());
 return substr(code,1,4)||'-'||substr(code,5,4)||'-'||substr(code,9,4);
end;
$fn$;

create function public.wedly_resolve_vendor_short_code(p_code text) returns uuid
language sql stable security definer set search_path='' as $fn$
 select i.token from public.wedly_vendor_invites i
 where i.singleton and p_code ~ '^[0-9A-HJKMNP-TV-Z]{12}$'
 and public.wedly_vendor_short_code(i.token)=p_code;
$fn$;

revoke all on function public.wedly_vendor_short_code(uuid), public.wedly_admin_vendor_short_code(),
 public.wedly_resolve_vendor_short_code(text) from public,anon,authenticated;
grant execute on function public.wedly_admin_vendor_short_code() to authenticated;
grant execute on function public.wedly_resolve_vendor_short_code(text) to anon,authenticated;

commit;
notify pgrst,'reload schema';
