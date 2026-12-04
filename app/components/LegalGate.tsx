'use client';
import {useEffect,useState,type ReactNode} from 'react';
import SignupConsents,{initialSignupChoices,requiredSignupChoices,signupConsentMetadata} from './SignupConsents';
import AuthLoading from './AuthLoading';
import Link from 'next/link';
import {supabase} from '../../lib/supabase';
type Approval={key:string;terms:boolean;organizer:boolean};
const approvals=new Map<string,Approval>();
let currentUser:string|null=null;
supabase?.auth.onAuthStateChange((_event,session)=>{const id=session?.user.id||null;if(id!==currentUser){approvals.clear();currentUser=id}});
export default function LegalGate({children,weddingId,owner=false}:{children:ReactNode;weddingId?:string|null;owner?:boolean}){
 const [choices,setChoices]=useState(initialSignupChoices);
 const key=(weddingId||'account')+':'+owner;
 const [result,setResult]=useState<Approval|null>(()=>currentUser?approvals.get(currentUser+':'+key)||null:null),[error,setError]=useState(''),[checked,setChecked]=useState(false),[busy,setBusy]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{let active=true;setError('');setChecked(false);async function load(){try{if(!supabase)throw Error();const {data:{session}}=await supabase.auth.getSession();if(!session)throw Error();const uid=session.user.id;const cacheKey=uid+':'+key;const cached=approvals.get(cacheKey);if(active){setResult(cached||null);let promotions=session.user.user_metadata?.wedly_promotional_communications===true;
 try{
  const pending=sessionStorage.getItem('wedly-signup-promotions');
  sessionStorage.removeItem('wedly-signup-promotions');
  if(pending!==null&&!cached?.terms)promotions=pending==='true';
 }catch{}
 setChoices({...initialSignupChoices,promotions});}const t=await supabase.rpc('wedly_terms_status');if(t.error)throw t.error;let organizer=true;if(owner&&weddingId){const o=await supabase.rpc('wedly_organizer_status',{p_wedding:weddingId});if(o.error)throw o.error;organizer=o.data===true}if(active&&currentUser===uid){const next={key,terms:t.data===true,organizer};if(next.terms&&next.organizer)approvals.set(cacheKey,next);else approvals.delete(cacheKey);setResult(next)}}catch{if(active){setResult(null);setError('Nu putem verifica documentele juridice. Reîncearcă.')}}}void load();return()=>{active=false}},[key,retry,weddingId,owner]);
 async function accept(){if(!supabase||!result||result.key!==key||(!result.terms&&!requiredSignupChoices(choices))||(!result.organizer&&!checked)||busy)return;setBusy(true);setError('');try{if(!result.terms){const {error:metadataError}=await supabase.auth.updateUser({data:signupConsentMetadata(choices)});if(metadataError)throw metadataError;const t=await supabase.rpc('wedly_accept_terms',{p_version:'2026-11-24-v1.1',p_accepted:true});if(t.error||t.data!==true)throw Error()}if(!result.organizer&&weddingId){const o=await supabase.rpc('wedly_accept_organizer',{p_wedding:weddingId});if(o.error||o.data!==true)throw Error()}setRetry(v=>v+1)}catch{setError('Acceptarea nu a putut fi salvată. Reîncearcă.')}finally{setBusy(false)}}
 if(result?.key===key&&result.terms&&result.organizer)return <>{children}</>;
 if(!error&&result?.key!==key)return <AuthLoading/>;
 return <main className="shell narrow"><section className="panel"><h1>Documente juridice WEDLY</h1>{error&&<p role="alert">{error}</p>}{result?.key===key?<>{!result.terms&&<SignupConsents value={choices} onChange={setChoices}/>}
 {!result.organizer&&<label className="check-row"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/>Confirm că sunt responsabil pentru legalitatea și corectitudinea datelor și materialelor introduse și pentru distribuirea lor.</label>}
 <button className="button" disabled={busy||(!result.terms&&!requiredSignupChoices(choices))||(!result.organizer&&!checked)} onClick={()=>void accept()}>Confirmă și continuă</button></>:<p>Verificăm acceptările…</p>}{error&&<button className="button secondary" onClick={()=>setRetry(v=>v+1)}>Reîncearcă</button>}<p><Link href="/contact">Contact și suport</Link></p><button className="text-button" onClick={async()=>{await supabase?.auth.signOut();window.location.href='/login'}}>Deconectare</button></section></main>
}
