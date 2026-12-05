'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';

export default function VendorInvite(){
 const [url,setUrl]=useState('');
 const [message,setMessage]=useState('');
 useEffect(()=>{
  let active=true;
  void supabase?.rpc('wedly_admin_vendor_short_code').then(({data,error})=>{
   if(!active)return;
   if(error||!data){setMessage('Linkul scurt devine disponibil după aplicarea migrării pentru invitații în Supabase.');return;}
   setUrl('wedly.ro/f/'+data);
  });
  return()=>{active=false;};
 },[]);
 return <section className="panel">
  <h2>Înscriere furnizori</h2>
  <Link className="button secondary" href="/furnizori/panou?preview=admin">Previzualizează panoul furnizorului</Link>
  <p>Poți tipări această adresă pe scrisoarea de invitație.</p>
  {url?<><label>Adresă scurtă de înscriere<input type="text" readOnly value={url} onFocus={event=>event.currentTarget.select()}/></label>
  <button type="button" className="button" onClick={async()=>{try{await navigator.clipboard.writeText(url);setMessage('Link copiat.');}catch{setMessage('Selectează linkul pentru a-l copia.');}}}>Copiază linkul</button></>:!message&&<p role="status">Se încarcă linkul…</p>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
