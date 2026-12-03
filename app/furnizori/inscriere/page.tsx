'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {supabase} from '../../../lib/supabase';

export default function VendorSignup(){
 const [token,setToken]=useState('');
 const [status,setStatus]=useState<'loading'|'ready'|'invalid'|'sent'>('loading');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 useEffect(()=>{
  let active=true;
  const invite=new URLSearchParams(location.hash.slice(1)).get('token')||'';
  if(!supabase||!/^[a-f0-9-]{36}$/i.test(invite)){setStatus('invalid');return;}
  void supabase.rpc('wedly_valid_vendor_invite',{p_token:invite}).then(({data,error})=>{
   if(!active)return;
   if(error||data!==true){setStatus('invalid');return;}
   setToken(invite);setStatus('ready');
  });
  return()=>{active=false;};
 },[]);
 async function signup(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(!supabase||busy||status!=='ready')return;
  const form=new FormData(event.currentTarget);
  if(form.get('terms')!=='on')return;
  setBusy(true);setMessage('');
  try{
   const {data,error}=await supabase.auth.signUp({
    email:String(form.get('email')).trim(),password:String(form.get('password')),
    options:{emailRedirectTo:location.origin+'/events',data:{
     wedly_vendor_invite:token,terms_version:'2026-11-24-v1.1',terms_accepted_at:new Date().toISOString(),
    }},
   });
   if(error)throw error;
   if(data.session){location.replace('/events');return;}
   setStatus('sent');
  }catch{setMessage('Contul nu a putut fi creat. Verifică datele și încearcă din nou.');}
  finally{setBusy(false);}
 }
 return <main className="shell narrow"><section className="panel">
  <h1>Creează un cont de furnizor</h1>
  {status==='loading'&&<p role="status">Verificăm linkul de înscriere…</p>}
  {status==='invalid'&&<p role="alert">Linkul de înscriere este indisponibil. Cere un link de la administratorul WEDLY.</p>}
  {status==='sent'&&<p role="status">Verifică emailul pentru confirmarea contului. După confirmare, te poți autentifica din pagina obișnuită WEDLY.</p>}
  {status==='ready'&&<form onSubmit={signup}>
   <label>Email de autentificare<input type="email" name="email" autoComplete="email" required/></label>
   <label>Parolă<input type="password" name="password" autoComplete="new-password" minLength={8} required/></label>
   <label className="check-row"><input type="checkbox" name="terms" required/><span>Am minimum 18 ani și accept <Link href="/termeni" target="_blank" rel="noopener">termenii</Link>. Am citit <Link href="/confidentialitate" target="_blank" rel="noopener">politica de confidențialitate</Link>.</span></label>
   <button className="button" type="submit" disabled={busy}>{busy?'Se creează contul…':'Creează contul de furnizor'}</button>
  </form>}
  {message&&<p role="alert">{message}</p>}
  <p><Link href="/login">Mergi la autentificare</Link></p>
 </section></main>;
}
