begin;

alter table public.wedly_vendor_profiles
 add column logo text not null default '',
 add column photos jsonb not null default '[]'::jsonb,
 add column testimonials jsonb not null default '[]'::jsonb,
 add column google_place_id text not null default '';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('wedly-vendor-media','wedly-vendor-media',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;

create function public.wedly_vendor_media_owner(path text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](jpg|png|webp)$'
 and exists(select 1 from public.wedly_vendor_profiles p where p.user_id=auth.uid() and p.id::text=split_part(path,'/',1));
$fn$;
create function public.wedly_vendor_media_read(path text) returns boolean
language sql stable security definer set search_path='' as $fn$
 select public.wedly_vendor_media_owner(path) or exists(
  select 1 from public.wedly_vendor_profiles p
  where p.published and p.id::text=split_part(path,'/',1) and (p.logo=path or p.photos ? path)
 );
$fn$;
revoke all on function public.wedly_vendor_media_owner(text),public.wedly_vendor_media_read(text) from public,anon,authenticated;
grant execute on function public.wedly_vendor_media_owner(text),public.wedly_vendor_media_read(text) to authenticated;
create policy wedly_vendor_media_upload on storage.objects for insert to authenticated
 with check (bucket_id='wedly-vendor-media' and public.wedly_vendor_media_owner(name));
create policy wedly_vendor_media_view on storage.objects for select to authenticated
 using (bucket_id='wedly-vendor-media' and public.wedly_vendor_media_read(name));

create or replace function public.wedly_save_vendor_profile(p_profile jsonb,p_offers jsonb) returns void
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
 clean_reviews jsonb;
 media jsonb:=coalesce(p_profile->'photos','[]'::jsonb);
 reviews jsonb:=coalesce(p_profile->'testimonials','[]'::jsonb);
 logo_path text:=coalesce(p_profile->>'logo','');
 place text:=coalesce(p_profile->>'google_place_id','');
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
 if jsonb_typeof(media) is distinct from 'array' or jsonb_typeof(reviews) is distinct from 'array'
 then raise exception 'Fotografii sau recenzii invalide.' using errcode='22023'; end if;
 if jsonb_array_length(media)>8 or jsonb_array_length(reviews)>8
  or (logo_path<>'' and not public.wedly_vendor_media_owner(logo_path))
  or exists(select 1 from jsonb_array_elements_text(media) path where not coalesce(public.wedly_vendor_media_owner(path),false))
  or (place<>'' and place !~ '^[A-Za-z0-9_-]{1,250}$')
  or exists(select 1 from jsonb_array_elements(reviews) review
   where jsonb_typeof(review) is distinct from 'object'
    or length(btrim(coalesce(review->>'author',''))) not between 2 and 100
    or length(btrim(coalesce(review->>'text',''))) not between 2 and 750)
 then raise exception 'Verifică fotografiile și recenziile.' using errcode='22023'; end if;
 if jsonb_array_length(p_offers)>10 or exists(
  select 1 from jsonb_array_elements(p_offers) offer
  where jsonb_typeof(offer) is distinct from 'object'
   or length(btrim(coalesce(offer->>'title',''))) not between 2 and 100
   or length(coalesce(offer->>'details',''))>1000
   or length(coalesce(offer->>'price',''))>80
   or coalesce(offer->>'kind','package') not in ('package','menu','service','discount')
   or (offer->>'kind'='discount' and coalesce(offer->>'code','') !~ '^[A-Za-z0-9_-]{3,30}$')
 ) then raise exception 'Verifică titlul, descrierea și prețul ofertelor.' using errcode='22023'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('title',btrim(offer->>'title'),
  'details',btrim(coalesce(offer->>'details','')),'price',btrim(coalesce(offer->>'price','')),
  'kind',coalesce(offer->>'kind','package'),'code',case when offer->>'kind'='discount' then upper(offer->>'code') else '' end) order by ord),'[]'::jsonb)
 into clean_offers from jsonb_array_elements(p_offers) with ordinality as x(offer,ord);
 select coalesce(jsonb_agg(jsonb_build_object('author',btrim(review->>'author'),'text',btrim(review->>'text')) order by ord),'[]'::jsonb)
 into clean_reviews from jsonb_array_elements(reviews) with ordinality as x(review,ord);
 update public.wedly_vendor_profiles p set business_name=name,city=location,
  category=p_profile->>'category',description=bio,contact_email=email,contact_phone=phone,
  website=site,published=visible,offers=clean_offers,
  logo=case when p_profile?'logo' then logo_path else p.logo end,
  photos=case when p_profile?'photos' then media else p.photos end,
  testimonials=case when p_profile?'testimonials' then clean_reviews else p.testimonials end,
  google_place_id=case when p_profile?'google_place_id' then place else p.google_place_id end,updated_at=now() where p.user_id=auth.uid();
end;
$fn$;

drop function public.wedly_vendor_directory(uuid,text,text,integer);
create function public.wedly_vendor_directory(p_wedding uuid,p_category text,p_search text,p_offset integer default 0)
returns table(id uuid,business_name text,category text,city text,description text,contact_email text,contact_phone text,website text,offers jsonb,logo text,photos jsonb,testimonials jsonb,google_place_id text)
language plpgsql stable security definer set search_path='' as $fn$
begin
 if auth.uid() is null or not public.wedly_module_within_plan(p_wedding,'vendors')
  or public.wedding_can(p_wedding,'expenses','read') is distinct from true
 then raise exception 'Acces indisponibil pentru acest eveniment.' using errcode='42501'; end if;
 return query select p.id,p.business_name,p.category,p.city,p.description,p.contact_email,p.contact_phone,p.website,p.offers,p.logo,p.photos,p.testimonials,p.google_place_id
 from public.wedly_vendor_profiles p where p.published
 and (p_category is null or p.category=p_category)
 and strpos(lower(p.business_name||' '||p.city||' '||p.category),lower(left(btrim(coalesce(p_search,'')),100)))>0
 order by p.category,p.business_name,p.id limit 21 offset greatest(coalesce(p_offset,0),0);
end;
$fn$;
revoke all on function public.wedly_vendor_directory(uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.wedly_vendor_directory(uuid,text,text,integer) to authenticated;

create table public.wedly_vendor_places_requests (
 user_id uuid primary key references auth.users(id) on delete cascade,
 window_start timestamptz not null,
 requests integer not null
);
alter table public.wedly_vendor_places_requests enable row level security;
revoke all on public.wedly_vendor_places_requests from public,anon,authenticated;
create function public.wedly_limit_vendor_places() returns boolean
language plpgsql security definer set search_path='' as $fn$
declare uid uuid:=auth.uid(); window_at timestamptz:=date_trunc('hour',now()); allowed integer;
begin
 if uid is null or not exists(select 1 from public.wedly_vendor_profiles where user_id=uid) then return false; end if;
 insert into public.wedly_vendor_places_requests as q(user_id,window_start,requests) values(uid,window_at,1)
 on conflict(user_id) do update set window_start=excluded.window_start,
  requests=case when q.window_start=excluded.window_start then q.requests+1 else 1 end
 where q.window_start<>excluded.window_start or q.requests<20
 returning requests into allowed;
 return allowed is not null;
end;
$fn$;
revoke all on function public.wedly_limit_vendor_places() from public,anon,authenticated;
grant execute on function public.wedly_limit_vendor_places() to authenticated;

commit;
notify pgrst,'reload schema';
