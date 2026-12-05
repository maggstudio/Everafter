'use client';
import {useState,type FormEvent} from 'react';
import {supabase} from '../../lib/supabase';
import {isVendorInviteToken,normalizeVendorInviteCode} from '../../lib/vendor-signup-intent';
import BrandLogo from '../components/BrandLogo';

export default function VendorRegistrationEntry(){
 const [code,setCode]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 async function continueSignup(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(busy)return;
  const normalized=normalizeVendorInviteCode(code);
  if(!normalized){setMessage('Verifică dacă ai introdus toate cele 12 caractere de pe scrisoare.');return;}
  if(!supabase){setMessage('Înscrierea este momentan indisponibilă.');return;}
  setBusy(true);setMessage('');
  try{
   const {data,error}=await supabase.rpc('wedly_resolve_vendor_short_code',{p_code:normalized});
   if(error)throw error;
   if(typeof data!=='string'||!isVendorInviteToken(data)){setMessage('Codul de invitație nu este valid. Verifică-l și încearcă din nou.');return;}
   location.assign('/furnizori/inscriere#'+new URLSearchParams({token:data}));
  }catch{setMessage('Codul nu a putut fi verificat. Încearcă din nou mai târziu.');}
  finally{setBusy(false);}
 }
 return <main className="shell narrow">
  <header className="top"><BrandLogo/></header>
  <section className="panel">
   <h1>Înscriere furnizori</h1>
   <p>Introdu codul de invitație de pe scrisoarea WEDLY.</p>
   <form onSubmit={continueSignup}>
    <label>Cod de invitație<input required type="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={24} placeholder="XXXX-XXXX-XXXX" value={code} onChange={event=>setCode(event.target.value)} aria-describedby={message?'vendor-invite-message':undefined}/></label>
    <button className="button" type="submit" disabled={busy}>{busy?'Se verifică…':'Continuă la înscriere'}</button>
   </form>
   {message&&<p id="vendor-invite-message" role="alert">{message}</p>}
  </section>
 </main>;
}
