'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';

export default function VendorInvite(){
 const [url,setUrl]=useState('');
 const [message,setMessage]=useState('');
 useEffect(()=>{
  let active=true;
  void supabase?.rpc('wedly_admin_vendor_invite').then(({data,error})=>{
   if(!active)return;
   if(error||!data){setMessage('Linkul devine disponibil după aplicarea migrării pentru furnizori în Supabase.');return;}
   setUrl(location.origin+'/furnizori/inscriere#token='+encodeURIComponent(data));
  });
  return()=>{active=false;};
 },[]);
 return <section className="panel">
  <h2>Înscriere furnizori</h2>
  <Link className="button secondary" href="/furnizori/panou?preview=admin">Previzualizează panoul furnizorului</Link>
  <p>Trimite acest link furnizorilor pe care vrei să îi inviți în directorul WEDLY.</p>
  {url?<><label>Link de înscriere<input type="url" readOnly value={url} onFocus={event=>event.currentTarget.select()}/></label>
  <button type="button" className="button" onClick={async()=>{try{await navigator.clipboard.writeText(url);setMessage('Link copiat.');}catch{setMessage('Selectează linkul pentru a-l copia.');}}}>Copiază linkul</button></>:!message&&<p role="status">Se încarcă linkul…</p>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
