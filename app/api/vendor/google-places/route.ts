import {createClient} from '@supabase/supabase-js';
import {NextResponse} from 'next/server';

const respond=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});

type GooglePlace={
 id:string;displayName?:{text?:string};formattedAddress?:string;internationalPhoneNumber?:string;websiteUri?:string;googleMapsUri?:string;rating?:number;
 reviews?:{text?:{text?:string};rating?:number;authorAttribution?:{displayName?:string;uri?:string}}[];
};
const httpsUrl=(value?:string)=>value&&/^https:\/\//i.test(value)?value:undefined;
function formatPlace(place:GooglePlace){
 return {id:place.id,name:place.displayName?.text||'',address:place.formattedAddress,phone:place.internationalPhoneNumber,
  website:httpsUrl(place.websiteUri),googleMapsUri:httpsUrl(place.googleMapsUri),rating:place.rating,
  reviews:place.reviews?.filter(review=>review.text?.text&&review.authorAttribution?.displayName).map(review=>({
   author:review.authorAttribution?.displayName,url:httpsUrl(review.authorAttribution?.uri),text:review.text?.text,rating:review.rating,
  })),
 };
}

export async function GET(request:Request){
 const site=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 const auth=request.headers.get('authorization')||'';
 if(!site||!anon||!/^Bearer [^\s]+$/.test(auth))return respond({error:'Autentificare necesară.'},401);
 const db=createClient(site,anon,{auth:{persistSession:false},global:{headers:{Authorization:auth}}});
 const {data:profile,error}=await db.rpc('wedly_my_vendor_profile');
 if(error||!profile)return respond({error:'Acces rezervat furnizorilor.'},403);
 const key=process.env.GOOGLE_PLACES_API_KEY;
 if(!key)return respond({error:'Google Places nu este conectat încă. Poți completa profilul direct.'},503);
 const params=new URL(request.url).searchParams;
 const place=params.get('place')||'',query=(params.get('q')||'').trim();
 if(place?!/^[A-Za-z0-9_-]{1,250}$/.test(place):query.length<3||query.length>120)return respond({error:'Căutare invalidă.'},400);
 const {data:allowed,error:limitError}=await db.rpc('wedly_limit_vendor_places');
 if(limitError)return respond({error:'Căutarea nu este disponibilă momentan.'},503);
 if(allowed!==true)return respond({error:'Ai atins limita de căutări. Încearcă mai târziu.'},429);
 try{
  const path=place?'/places/'+encodeURIComponent(place)+'?languageCode=ro':'/places:searchText';
  const baseFields='id,displayName,formattedAddress';
  const extraFields='internationalPhoneNumber,websiteUri,googleMapsUri,rating,reviews';
  const mask=place?baseFields+','+extraFields:baseFields.split(',').map(field=>'places.'+field).join(',');
  const result=await fetch('https://places.googleapis.com/v1'+path,{
   method:place?'GET':'POST',
   headers:{'X-Goog-Api-Key':key,'X-Goog-FieldMask':mask,'Content-Type':'application/json'},
   ...(place?{}:{body:JSON.stringify({textQuery:query,languageCode:'ro',pageSize:5})}),
   signal:AbortSignal.timeout(7000),cache:'no-store',
  });
  if(!result.ok)return respond({error:'Google Places nu a răspuns la căutare.'},502);
  const body=await result.json();
  return place?respond({place:formatPlace(body as GooglePlace)}):respond({places:(body.places||[]).map(formatPlace)});
 }catch{return respond({error:'Căutarea în Google Places nu a reușit.'},502);}
}
