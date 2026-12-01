-- Depends on public.wedly_platform_admin() from supabase/platform_admin.sql.
begin;

create table public.platform_discount_codes (
 code text primary key check (code ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'),
 percent_off integer not null check (percent_off between 1 and 100),
 active boolean not null default true,
 created_at timestamptz not null default now()
);

alter table public.platform_discount_codes enable row level security;
revoke all on table public.platform_discount_codes from public, anon, authenticated;

create function public.wedly_admin_discount_codes()
returns setof public.platform_discount_codes
language plpgsql stable security definer set search_path = ''
as $$
begin
 if public.wedly_platform_admin() is distinct from true then
  raise exception 'Access denied' using errcode = '42501';
 end if;
 return query select d.* from public.platform_discount_codes d order by d.created_at desc, d.code;
end;
$$;

create function public.wedly_admin_create_discount_code(p_code text, p_percent_off integer)
returns setof public.platform_discount_codes
language plpgsql security definer set search_path = ''
as $$
declare
 normalized text := upper(btrim(p_code) collate "C");
 result public.platform_discount_codes;
begin
 if public.wedly_platform_admin() is distinct from true then
  raise exception 'Access denied' using errcode = '42501';
 end if;
 if normalized is null or normalized !~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'
    or p_percent_off is null or p_percent_off not between 1 and 100 then
  raise exception 'Invalid discount code or percentage' using errcode = '22023';
 end if;
 insert into public.platform_discount_codes (code, percent_off)
 values (normalized, p_percent_off)
 returning * into result;
 return next result;
end;
$$;

create function public.wedly_admin_set_discount_active(p_code text, p_active boolean)
returns setof public.platform_discount_codes
language plpgsql security definer set search_path = ''
as $$
declare result public.platform_discount_codes;
begin
 if public.wedly_platform_admin() is distinct from true then
  raise exception 'Access denied' using errcode = '42501';
 end if;
 if p_active is null then raise exception 'Invalid status' using errcode = '22023'; end if;
 update public.platform_discount_codes d set active = p_active
 where d.code = p_code
 returning d.* into result;
 if not found then raise exception 'Discount code not found' using errcode = 'P0002'; end if;
 return next result;
end;
$$;

revoke all on function public.wedly_admin_discount_codes() from public, anon, authenticated;
revoke all on function public.wedly_admin_create_discount_code(text, integer) from public, anon, authenticated;
revoke all on function public.wedly_admin_set_discount_active(text, boolean) from public, anon, authenticated;
grant execute on function public.wedly_admin_discount_codes() to authenticated;
grant execute on function public.wedly_admin_create_discount_code(text, integer) to authenticated;
grant execute on function public.wedly_admin_set_discount_active(text, boolean) to authenticated;

commit;
