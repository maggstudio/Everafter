'use client';
import SignupConsents,{initialSignupChoices,requiredSignupChoices,signupConsentMetadata} from '../components/SignupConsents';
import {vendorSignupKey} from '../../lib/vendor-signup-intent';
import {PublicThemeControl} from '../components/ThemeSettings';
import SmartHomeLogo from '../components/SmartHomeLogo';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {supabase} from '../../lib/supabase';

import {PlanCards,usePlanCatalog} from '../components/EventPlans';
export default function Login(){
 const catalog=usePlanCatalog();
 const [plan,setPlan]=useState('');
 function choosePlan(code:string){
  setPlan(code);
  try{localStorage.setItem('wedly-signup-plan',code);}catch{}
 }
 const [email,setEmail]=useState(''),[password,setPassword]=useState('');
 const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login');
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[showPassword,setShowPassword]=useState(false);
 const [choices,setChoices]=useState(initialSignupChoices);
 const router=useRouter();
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('mode')==='signup')setMode('signup')},[]);
 async function googleLogin(){
  if(!supabase||busy)return;
  if(mode==='signup'&&catalog.available&&!plan){setMessage('Alege un pachet pentru eveniment.');return;}
  if(mode==='signup'&&!requiredSignupChoices(choices)){setMessage('Confirmă vârsta și acceptă documentele înainte de a continua.');return;}
  try{
   sessionStorage.removeItem(vendorSignupKey);
   if(mode==='signup')sessionStorage.setItem('wedly-signup-promotions',String(choices.promotions));
  }catch{}
  setBusy(true);setMessage('');
  try{const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/auth/google',scopes:'openid email profile'}});if(error)throw error}
  catch{setMessage('Autentificarea Google nu este disponibilă momentan. Încearcă din nou sau folosește emailul.');setBusy(false)}
 }
 async function submit(e:React.FormEvent){
  e.preventDefault();if(!supabase){setMessage('Serviciul de autentificare nu este configurat.');return}
  setBusy(true);setMessage('');
  try{
   if(mode==='forgot'){
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/reset-password'});
    if(error)throw error;
    setMessage('Dacă adresa este asociată unui cont, vei primi un email cu instrucțiuni pentru resetarea parolei. Verifică și Spam.');
    return;
   }
   if(mode==='signup'){
    if(catalog.error||(catalog.available&&!plan)){setMessage('Alege un pachet disponibil pentru a continua.');return;}
    if(!requiredSignupChoices(choices)){setMessage('Confirmă vârsta și acceptă documentele pentru a crea contul.');return;}
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+'/events',data:{wedly_preferred_plan:plan||undefined,...signupConsentMetadata(choices)}}});
    if(error)throw error;
    if(data.session){router.replace('/events');return}
    setMessage('Verifică emailul pentru confirmarea contului. Dacă ai deja un cont, folosește Autentificare sau Ai uitat parola.');
    return;
   }
   const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
   if(error){
    if(error.message.toLowerCase().includes('email not confirmed'))setMessage('Adresa de email nu este confirmată. Verifică mesajul de confirmare din Inbox sau Spam.');
    else if(error.message.toLowerCase().includes('invalid login credentials'))setMessage('Email sau parolă incorectă. Poți folosi „Ai uitat parola?” pentru recuperare.');
    else setMessage(error.message);
    return;
   }
   router.replace('/events');
  }catch(err){setMessage(err instanceof Error?err.message:'A apărut o eroare. Încearcă din nou.')}
  finally{setBusy(false)}
 }
 return <main className={mode==='signup'&&catalog.available?'shell':'shell narrow'}><header className="top"><SmartHomeLogo/><PublicThemeControl/></header><section className="panel"><span className="eyebrow">CONTUL TĂU</span><h1>{mode==='signup'?'Creează un cont':mode==='forgot'?'Resetează parola':'Autentificare'}</h1><p>{mode==='forgot'?'Introdu adresa de email și îți trimitem un link pentru a alege o parolă nouă.':'Organizarea evenimentului tău, într-un spațiu privat.'}</p>{mode==='signup'&&(catalog.loading?<p role="status">Se încarcă pachetele…</p>:catalog.available?<section><h2>Alege pachetul evenimentului</h2><PlanCards plans={catalog.plans} value={plan} onChoose={p=>choosePlan(p.code)}/>{!catalog.plans.some(p=>p.price_ron===0)&&<p>Momentan nu există pachete disponibile la 0 lei.</p>}</section>:catalog.error?<p role="alert">Pachetele nu s-au putut încărca. Reîncarcă pagina.</p>:null)}<form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>{mode!=='forgot'&&<label>Parolă<input type={showPassword?"text":"password"} minLength={6} autoComplete={mode==='signup'?'new-password':'current-password'} required value={password} onChange={e=>setPassword(e.target.value)}/></label>}{mode!=='forgot'&&<label className="password-visibility"><input type="checkbox" checked={showPassword} onChange={e=>setShowPassword(e.target.checked)}/> Afișează parola</label>}{mode==='signup'&&<SignupConsents value={choices} onChange={setChoices}/>}<p className="hint">Consultă <Link href="/confidentialitate" target="_blank" rel="noopener">Politica de confidențialitate</Link>.</p><button className="button full" type="submit" disabled={busy||(mode==='signup'&&(!requiredSignupChoices(choices)||catalog.loading||catalog.error||(catalog.available&&!plan)))}>{busy?'Se procesează...':mode==='signup'?'Creează cont':mode==='forgot'?'Trimite linkul de resetare':'Intră în cont'}</button></form>{mode!=='forgot'&&<><div style={{display:'flex',alignItems:'center',gap:12,margin:'18px 0'}}><hr style={{flex:1,opacity:.25}}/><span>sau</span><hr style={{flex:1,opacity:.25}}/></div><button type="button" className="button secondary full" disabled={busy} onClick={()=>void googleLogin()} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10}}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-2.9-.4-4.3H24v8.2h11a9.4 9.4 0 0 1-4.1 6.2v5.3h6.7c3.9-3.6 6-8.9 6-15.4Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.6-4.9l-6.7-5.3c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.5H5.7v5.5A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.2a12 12 0 0 1 0-6.4v-5.5H5.7a20 20 0 0 0 0 17.4Z"/><path fill="#EA4335" d="M24 12.3c3 0 5.7 1 7.8 3l5.9-5.9A19.5 19.5 0 0 0 24 4 20 20 0 0 0 5.7 15.3l6.9 5.5c1.6-4.9 6.1-8.5 11.4-8.5Z"/></svg>Continuă cu Google</button><p className="hint">La prima conectare, vei confirma termenii WEDLY înainte de accesarea evenimentelor.</p></>}{message&&<p role="status" aria-live="polite">{message}</p>}<div className="auth-links">{mode==='login'&&<button type="button" className="text-button" onClick={()=>{setMode('forgot');setMessage('')}}>Ai uitat parola?</button>}{mode!=='login'&&<button type="button" className="text-button" onClick={()=>{setMode('login');setMessage('')}}>Înapoi la autentificare</button>}{mode!=='signup'&&<button type="button" className="text-button" onClick={()=>{setMode('signup');setMessage('')}}>Nu ai cont? Înregistrează-te</button>}</div></section></main>
}
