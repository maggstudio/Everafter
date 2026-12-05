'use client';
import {useEffect,useState} from 'react';
import {supabase} from '../../../lib/supabase';

type Place={id:string;name:string;address?:string;phone?:string;website?:string;googleMapsUri?:string;rating?:number;reviews?:{author:string;url?:string;text:string;rating?:number}[]};

export default function GooglePlacePanel({placeId,onChange,preview}:{placeId:string;onChange:(value:string)=>void;preview:boolean}){
 const [query,setQuery]=useState(''),[results,setResults]=useState<Place[]>([]),[loading,setLoading]=useState(false),[message,setMessage]=useState(''),[place,setPlace]=useState<Place|null>(null);
 async function request(params:Record<string,string>,signal?:AbortSignal){
  const session=await supabase?.auth.getSession();
  const token=session?.data.session?.access_token;
  if(!token)throw Error('Autentifică-te din nou pentru a conecta profilul.');
  const result=await fetch('/api/vendor/google-places?'+new URLSearchParams(params),{headers:{Authorization:'Bearer '+token},cache:'no-store',signal});
  const body=await result.json();
  if(!result.ok)throw Error(body.error||'Datele din Google nu sunt disponibile.');
  return body;
 }
 useEffect(()=>{
  setPlace(null);
  if(!placeId||preview)return;
  const abort=new AbortController();
  void request({place:placeId},abort.signal).then(result=>{if(!abort.signal.aborted)setPlace(result.place);}).catch(error=>{if(!abort.signal.aborted)setMessage(error instanceof Error?error.message:'Nu am putut încărca profilul Google.');});
  return()=>abort.abort();
 },[placeId,preview]);
 async function search(){
  if(query.trim().length<3||loading)return;
  setMessage('');setResults([]);setLoading(true);
  try{
   const body=await request({q:query.trim()});
   setResults(body.places);
   if(!body.places.length)setMessage('Nu am găsit rezultate. Încearcă și numele localității.');
  }catch(error){setMessage(error instanceof Error?error.message:'Căutarea nu a reușit.');}
  finally{setLoading(false);}
 }
 return <div>
  <h3>Profil din Google Places</h3>
  <p>Asociază afacerea pentru a vedea aici datele și recenziile disponibile în Google Maps.</p>
  {preview?<p className="hint">Conectarea se poate face dintr-un cont furnizor.</p>:<>
   <label>Nume afacere și localitate<input type="search" value={query} maxLength={120} onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();void search();}}}/></label>
   <div className="row-controls"><button type="button" className="button secondary" disabled={loading||query.trim().length<3} onClick={()=>void search()}>{loading?'Se caută…':'Caută în Google Maps'}</button>
   {placeId&&<button type="button" className="button secondary" onClick={()=>{onChange('');setMessage('');}}>Elimină asocierea</button>}</div>
   {message&&<p role="status">{message}</p>}
   {results.map(item=><div className="list-row" key={item.id}><span><strong>{item.name}</strong><small>{item.address}</small></span><button type="button" className="button secondary" onClick={()=>{onChange(item.id);setResults([]);}}>Asociază</button></div>)}
   {place&&<div className="panel"><strong>{place.name}</strong><p>{[place.address,place.phone].filter(Boolean).join(' · ')}</p>
    {place.rating!==undefined&&<p>{place.rating} / 5 · Google Maps</p>}
    {place.website&&<p>Site: {place.website}</p>}
    {place.reviews?.map((review,index)=><blockquote key={index}><p>{review.text}</p><cite>{review.url?<a href={review.url} target="_blank" rel="noopener noreferrer">{review.author}</a>:review.author} · Google Maps{review.rating?' · '+review.rating+'/5':''}</cite></blockquote>)}
    {place.googleMapsUri&&<a href={place.googleMapsUri} target="_blank" rel="noopener noreferrer">Vezi pe Google Maps</a>}
   </div>}
  </>}
 </div>;
}
