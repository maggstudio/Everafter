import {createClient} from '@supabase/supabase-js';
import {NextResponse} from 'next/server';

const respond=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});

type MapsPlace={place_id?:string;title?:string;address?:string;phone?:string;website?:string;rating?:number};
type MapsReview={user?:{name?:string;link?:string};snippet?:string;extracted_snippet?:{original?:string;translated?:string};rating?:number};
type MapsResponse={error?:string;local_results?:MapsPlace[];place_results?:MapsPlace;place_info?:MapsPlace;reviews?:MapsReview[]};

const placeId=/^[A-Za-z0-9_-]{1,250}$/;
const httpsUrl=(value?:string)=>value&&/^https:\/\//i.test(value)?value:undefined;

function formatPlace(place:MapsPlace,id:string,reviews:MapsReview[]=[]){
 return {id,name:place.title||'',address:place.address,phone:place.phone,website:httpsUrl(place.website),rating:place.rating,
  googleMapsUri:'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:place.title||id,query_place_id:id}),
  reviews:reviews.flatMap(review=>{
   const text=review.extracted_snippet?.translated||review.extracted_snippet?.original||review.snippet;
   return text&&review.user?.name?[{author:review.user.name,url:httpsUrl(review.user.link),text,rating:review.rating}]:[];
  }).slice(0,5),
 };
}

async function serpSearch(key:string,parameters:Record<string,string>):Promise<MapsResponse>{
 const url=new URL('https://serpapi.com/search.json');
 url.search=new URLSearchParams({api_key:key,hl:'ro',...parameters}).toString();
 const result=await fetch(url,{signal:AbortSignal.timeout(7000),cache:'no-store'});
 if(!result.ok)throw Error('Maps search unavailable');
 const data:MapsResponse=await result.json();
 if(data.error)throw Error('Maps search unavailable');
 return data;
}

export async function GET(request:Request){
 const site=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 const auth=request.headers.get('authorization')||'';
 if(!site||!anon||!/^Bearer [^\s]+$/.test(auth))return respond({error:'Autentificare necesară.'},401);
 const db=createClient(site,anon,{auth:{persistSession:false},global:{headers:{Authorization:auth}}});
 const {data:profile,error}=await db.rpc('wedly_my_vendor_profile');
 if(error||!profile)return respond({error:'Acces rezervat furnizorilor.'},403);
 const key=(process.env.SERPAPI_API_KEY||process.env.GOOGLE_PLACES_API_KEY)?.trim();
 if(!key)return respond({error:'Google Places nu este conectat încă. Poți completa profilul direct.'},503);
 const params=new URL(request.url).searchParams;
 const place=params.get('place')||'',query=(params.get('q')||'').trim();
 if(place?!placeId.test(place):query.length<3||query.length>120)return respond({error:'Căutare invalidă.'},400);
 const {data:allowed,error:limitError}=await db.rpc('wedly_limit_vendor_places');
 if(limitError)return respond({error:'Căutarea nu este disponibilă momentan.'},503);
 if(allowed!==true)return respond({error:'Ai atins limita de căutări. Încearcă mai târziu.'},429);
 try{
  if(!place){
   const data=await serpSearch(key,{engine:'google_maps',type:'search',q:query,gl:'ro'});
   const results=Array.isArray(data.local_results)?data.local_results:data.place_results?[data.place_results]:[];
   return respond({places:results.flatMap(item=>item.place_id&&placeId.test(item.place_id)&&item.title?[formatPlace(item,item.place_id)]:[]).slice(0,5)});
  }
  const [detail,review]=await Promise.allSettled([
   serpSearch(key,{engine:'google_maps',type:'place',place_id:place}),
   serpSearch(key,{engine:'google_maps_reviews',place_id:place,sort_by:'qualityScore'}),
  ]);
  const details=detail.status==='fulfilled'?detail.value.place_results:undefined;
  const reviewData=review.status==='fulfilled'?review.value:undefined;
  if(!details&&!reviewData?.place_info)return respond({error:'Profilul Google nu a putut fi încărcat.'},502);
  return respond({place:formatPlace({...reviewData?.place_info,...details},place,Array.isArray(reviewData?.reviews)?reviewData.reviews:[])});
 }catch{return respond({error:'Căutarea în Google Maps nu a reușit.'},502);}
}
