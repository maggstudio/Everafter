begin;

create table public.wedly_vendor_invites (
 singleton boolean primary key default true check(singleton),
 token uuid not null default gen_random_uuid()
);
insert into public.wedly_vendor_invites default values;

create table public.wedly_vendor_profiles (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references auth.users(id) on delete cascade,
 business_name text not null default '',
 category text not null default 'Altele' check(category in ('Restaurant / locație','Muzică / DJ','Foto / Video','Flori / decor','Catering / tort','Ținute / beauty','Transport','Ceremonie','Altele')),
 city text not null default '',
 description text not null default '',
 contact_email text not null default '',
 contact_phone text not null default '',
 website text not null default '',
 published boolean not null default false,
 offers jsonb not null default '[]'::jsonb,
 updated_at timestamptz not null default now()
);
create index wedly_vendor_directory_search on public.wedly_vendor_profiles(category,business_name,id) where published;

alter table public.wedly_vendor_invites enable row level security;
alter table public.wedly_vendor_profiles enable row level security;
revoke all on public.wedly_vendor_invites,public.wedly_vendor_profiles from public,anon,authenticated;

create function public.wedly_admin_vendor_invite() returns uuid
language plpgsql stable security definer set search_path='' as $fn$
begin
 if public.wedly_platform_admin() is distinct from true then raise exception 'Access denied' using errcode='42501'; end if;
 return (select token from public.wedly_vendor_invites where singleton);
end;
$fn$;

create function public.wedly_valid_vendor_invite(p_token uuid) returns boolean
language sql stable security definer set search_path='' as $fn$
 select exists(select 1 from public.wedly_vendor_invites where singleton and token=p_token);
$fn$;

-- This is the only account provisioning path. A confirmed Supabase account
-- and the administrator's invitation are required on the database side.
create function public.wedly_vendor_portal_status() returns boolean
language plpgsql security definer set search_path='' as $fn$
declare uid uuid:=auth.uid();
begin
 if uid is null then return false; end if;
 if exists(select 1 from public.wedly_vendor_profiles where user_id=uid) then return true; end if;
 if not exists(
  select 1 from auth.users u join public.wedly_vendor_invites i
   on i.token::text=u.raw_user_meta_data->>'wedly_vendor_invite'
  where u.id=uid and u.email_confirmed_at is not null
 ) then return false; end if;
 insert into public.wedly_vendor_profiles(user_id) values(uid) on conflict(user_id) do nothing;
 return true;
end;
$fn$;

create function public.wedly_my_vendor_profile() returns jsonb
language sql stable security definer set search_path='' as $fn$
 select to_jsonb(p)-'user_id' from public.wedly_vendor_profiles p where p.user_id=auth.uid();
$fn$;

create function public.wedly_save_vendor_profile(p_profile jsonb,p_offers jsonb) returns void
language plpgsql security definer set search_path='' as $fn$
declare
 name text:=btrim(coalesce(p_profile->>'business_name',''));
 location text:=btrim(coalesce(p_profile->>'city',''));
 email text:=btrim(coalesce(p_profile->>'contact_email',''));
 phone text:=btrim(coalesce(p_profile->>'contact_phone',''));
 site text:=btrim(coalesce(p_profile->>'website',''));
 bio text:=btrim(coalesce(p_profile->>'description',''));
 visible boolean:=coalesce(p_profile->'published'='true'::jsonb,false);
 clean_offers jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.wedly_vendor_profiles p where p.user_id=auth.uid())
 then raise exception 'Acces rezervat furnizorilor.' using errcode='42501'; end if;
 if jsonb_typeof(p_profile) is distinct from 'object' or length(p_profile::text)>12000
  or jsonb_typeof(p_offers) is distinct from 'array' or length(p_offers::text)>20000
 then raise exception 'Date furnizor invalide.' using errcode='22023'; end if;
 if length(name) not between 2 and 120 or length(location) not between 2 and 100 or length(bio)>1600
  or length(email)>254 or (email<>'' and email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')
  or (phone<>'' and phone !~ '^[+0-9][0-9 ().-]{5,29}$')
  or length(site)>240 or (site<>'' and site !~* '^https?://[[:alnum:]][^[:space:]]+$')
  or (visible and (bio='' or (email='' and phone='' and site='')))
 then raise exception 'Completează numele, localitatea și datele profilului. Pentru publicare adaugă o descriere și o metodă de contact.' using errcode='22023'; end if;
 if jsonb_array_length(p_offers)>10 or exists(
  select 1 from jsonb_array_elements(p_offers) offer
  where jsonb_typeof(offer) is distinct from 'object'
   or length(btrim(coalesce(offer->>'title',''))) not between 2 and 100
   or length(coalesce(offer->>'details',''))>1000
   or length(coalesce(offer->>'price',''))>80
 ) then raise exception 'Verifică titlul, descrierea și prețul ofertelor.' using errcode='22023'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('title',btrim(offer->>'title'),
  'details',btrim(coalesce(offer->>'details','')),'price',btrim(coalesce(offer->>'price',''))) order by ord),'[]'::jsonb)
 into clean_offers from jsonb_array_elements(p_offers) with ordinality as x(offer,ord);
 update public.wedly_vendor_profiles p set business_name=name,city=location,
  category=p_profile->>'category',description=bio,contact_email=email,contact_phone=phone,
  website=site,published=visible,offers=clean_offers,updated_at=now() where p.user_id=auth.uid();
end;
$fn$;

create function public.wedly_vendor_directory(p_wedding uuid,p_category text,p_search text,p_offset integer default 0)
returns table(id uuid,business_name text,category text,city text,description text,contact_email text,contact_phone text,website text,offers jsonb)
language plpgsql stable security definer set search_path='' as $fn$
begin
 if auth.uid() is null or not public.wedly_module_within_plan(p_wedding,'vendors')
  or public.wedding_can(p_wedding,'expenses','read') is distinct from true
 then raise exception 'Acces indisponibil pentru acest eveniment.' using errcode='42501'; end if;
 return query select p.id,p.business_name,p.category,p.city,p.description,p.contact_email,p.contact_phone,p.website,p.offers
 from public.wedly_vendor_profiles p where p.published
 and (p_category is null or p.category=p_category)
 and strpos(lower(p.business_name||' '||p.city||' '||p.category),lower(left(btrim(coalesce(p_search,'')),100)))>0
 order by p.category,p.business_name,p.id limit 21 offset greatest(coalesce(p_offset,0),0);
end;
$fn$;

revoke all on function public.wedly_admin_vendor_invite(),public.wedly_valid_vendor_invite(uuid),
 public.wedly_vendor_portal_status(),public.wedly_my_vendor_profile(),public.wedly_save_vendor_profile(jsonb,jsonb),
 public.wedly_vendor_directory(uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.wedly_valid_vendor_invite(uuid) to anon,authenticated;
grant execute on function public.wedly_admin_vendor_invite(),public.wedly_vendor_portal_status(),
 public.wedly_my_vendor_profile(),public.wedly_save_vendor_profile(jsonb,jsonb),public.wedly_vendor_directory(uuid,text,text,integer) to authenticated;

commit;
notify pgrst,'reload schema';
