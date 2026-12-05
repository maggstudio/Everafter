'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';

export default function VendorInvite(){
 const [code,setCode]=useState('');
 const [message,setMessage]=useState('');
 useEffect(()=>{
  let active=true;
  void supabase?.rpc('wedly_admin_vendor_short_code').then(({data,error})=>{
   if(!active)return;
   if(error||!data){setMessage('Codul devine disponibil după aplicarea migrării pentru invitații în Supabase.');return;}
   setCode(data);
  });
  return()=>{active=false;};
 },[]);
 return <section className="panel">
  <h2>Înscriere furnizori</h2>
  <Link className="button secondary" href="/furnizori/panou?preview=admin">Previzualizează panoul furnizorului</Link>
  <p>Tipărește adresa și codul de invitație pe scrisoare.</p>
  <label>Adresă de înscriere<input type="text" readOnly value="wedly.ro/inregistrare" onFocus={event=>event.currentTarget.select()}/></label>
  {code?<><label>Cod de invitație<input type="text" readOnly value={code} onFocus={event=>event.currentTarget.select()}/></label>
  <button type="button" className="button" onClick={async()=>{try{await navigator.clipboard.writeText('wedly.ro/inregistrare\nCod de invitație: '+code);setMessage('Adresa și codul au fost copiate.');}catch{setMessage('Poți selecta și copia adresa și codul din câmpurile de mai sus.');}}}>Copiază pentru scrisoare</button></>:!message&&<p role="status">Se încarcă codul…</p>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
