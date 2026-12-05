'use client';
import SignupConsents,{initialSignupChoices,requiredSignupChoices,signupConsentMetadata} from '../../components/SignupConsents';
import {isVendorInviteToken,vendorSignupKey} from '../../../lib/vendor-signup-intent';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {supabase} from '../../../lib/supabase';

export default function VendorSignup(){
 const [token,setToken]=useState('');
 const [status,setStatus]=useState<'loading'|'ready'|'invalid'|'sent'>('loading');
 const [choices,setChoices]=useState(initialSignupChoices);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 useEffect(()=>{
  let active=true;
  const invite=new URLSearchParams(location.hash.slice(1)).get('token')||'';
  if(!supabase||!isVendorInviteToken(invite)){setStatus('invalid');return;}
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
  if(!requiredSignupChoices(choices))return;
  setBusy(true);setMessage('');
  try{
   const {data,error}=await supabase.auth.signUp({
    email:String(form.get('email')).trim(),password:String(form.get('password')),
    options:{emailRedirectTo:location.origin+'/events',data:{
     wedly_vendor_invite:token,...signupConsentMetadata(choices),
    }},
   });
   const existingAccount=error
    ?error.code==='user_already_exists'||error.code==='email_exists'
    :!data.session&&data.user?.identities?.length===0;
   if(existingAccount){
    setMessage('Există deja un cont WEDLY cu această adresă. Mergi la autentificare sau folosește „Ai uitat parola?”.');
    return;
   }
   if(error)throw error;
   if(data.session){location.replace('/events');return;}
   setStatus('sent');
  }catch{setMessage('Contul nu a putut fi creat. Verifică datele și încearcă din nou.');}
  finally{setBusy(false);}
 }
 async function signupWithGoogle(){
  if(!supabase||busy||status!=='ready'||!requiredSignupChoices(choices))return;
  setBusy(true);setMessage('');
  try{
   sessionStorage.setItem(vendorSignupKey,JSON.stringify({token,promotions:choices.promotions,createdAt:Date.now()}));
   const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{
    redirectTo:location.origin+'/auth/google',scopes:'openid email profile',queryParams:{prompt:'select_account'},
   }});
   if(error)throw error;
  }catch{
   try{sessionStorage.removeItem(vendorSignupKey);}catch{}
   setMessage('Conectarea cu Google nu a reușit. Încearcă din nou sau folosește emailul.');
   setBusy(false);
  }
 }
 return <main className="shell narrow"><section className="panel">
  <h1>Creează un cont de furnizor</h1>
  {status==='loading'&&<p role="status">Verificăm linkul de înscriere…</p>}
  {status==='invalid'&&<p role="alert">Linkul de înscriere este indisponibil. Cere un link de la administratorul WEDLY.</p>}
  {status==='sent'&&<p role="status">Verifică emailul pentru confirmarea contului. După confirmare, te poți autentifica din pagina obișnuită WEDLY.</p>}
  {status==='ready'&&<form onSubmit={signup}>
   <label>Email de autentificare<input type="email" name="email" autoComplete="email" required/></label>
   <label>Parolă<input type="password" name="password" autoComplete="new-password" minLength={8} required/></label>
   <SignupConsents value={choices} onChange={setChoices}/>
   <button className="button" type="submit" disabled={busy||!requiredSignupChoices(choices)}>{busy?'Se creează contul…':'Creează contul de furnizor'}</button>
  </form>}
  {status==='ready'&&<button type="button" className="button secondary full" disabled={busy||!requiredSignupChoices(choices)} onClick={()=>void signupWithGoogle()}>Continuă cu Google</button>}
  {message&&<p role="alert">{message}</p>}
  <p><Link href="/login">Mergi la autentificare</Link></p>
 </section></main>;
}
