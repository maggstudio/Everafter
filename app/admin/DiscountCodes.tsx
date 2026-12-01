'use client';
import {useEffect,useState,type FormEvent} from 'react';
import {supabase} from '../../lib/supabase';

type DiscountCode={code:string;percent_off:number;active:boolean;created_at:string};

function errorMessage(code:string|undefined){
 if(code==='23505')return 'Codul există deja.';
 if(code==='42501')return 'Doar administratorul Wedly poate gestiona codurile.';
 if(code==='PGRST202')return 'Secțiunea va fi disponibilă după aplicarea migrării pentru codurile de reducere în Supabase.';
 return 'Operațiunea nu a reușit. Încearcă din nou.';
}

export default function DiscountCodes(){
 const [codes,setCodes]=useState<DiscountCode[]>([]);
 const [code,setCode]=useState('');
 const [percentage,setPercentage]=useState('');
 const [attempt,setAttempt]=useState(0);
 const [loading,setLoading]=useState(true);
 const [loadError,setLoadError]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');

 useEffect(()=>{
  let current=true;
  const client=supabase;
  if(!client)return;
  void (async()=>{
   try{
    const {data,error}=await client.rpc('wedly_admin_discount_codes');
    if(!current)return;
    if(error)setLoadError(errorMessage(error.code));
    else setCodes((data??[]) as DiscountCode[]);
   }catch{
    if(current)setLoadError(errorMessage(undefined));
   }finally{
    if(current)setLoading(false);
   }
  })();
  return()=>{current=false;};
 },[attempt]);

 async function create(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(!supabase||busy||loading||loadError)return;
  const normalized=code.trim().toUpperCase();
  const percent=Number(percentage);
  setError('');
  setMessage('');
  if(!/^[A-Z0-9][A-Z0-9_-]{2,31}$/.test(normalized)||!Number.isInteger(percent)||percent<1||percent>100){
   setError('Introdu un cod valid și un procent întreg între 1 și 100.');
   return;
  }
  setBusy(true);
  try{
   const {data,error}=await supabase.rpc('wedly_admin_create_discount_code',{p_code:normalized,p_percent_off:percent}).single();
   if(error||!data){setError(errorMessage(error?.code));return;}
   const created=data as DiscountCode;
   setCodes(previous=>[created,...previous.filter(item=>item.code!==created.code)]);
   setMessage('Codul '+created.code+' a fost creat.');
   setCode('');
   setPercentage('');
  }catch{setError(errorMessage(undefined));}
  finally{setBusy(false);}
 }

 async function toggle(item:DiscountCode){
  if(!supabase||busy)return;
  setBusy(true);
  setError('');
  setMessage('');
  try{
   const {data,error}=await supabase.rpc('wedly_admin_set_discount_active',{p_code:item.code,p_active:!item.active}).single();
   if(error||!data){setError(errorMessage(error?.code));return;}
   const updated=data as DiscountCode;
   setCodes(previous=>previous.map(code=>code.code===updated.code?updated:code));
   setMessage('Codul '+updated.code+(updated.active?' a fost activat.':' a fost dezactivat.'));
  }catch{setError(errorMessage(undefined));}
  finally{setBusy(false);}
 }

 return <section className="panel">
  <h2>Coduri de reducere</h2>
  <p>Pregătește reduceri procentuale pentru pachete. În perioada de lansare, achizițiile sunt dezactivate.</p>
  {loading&&<p role="status">Se încarcă lista…</p>}
  {loadError&&<><p role="alert">{loadError}</p><button type="button" className="button secondary" onClick={()=>{setLoadError('');setLoading(true);setAttempt(n=>n+1)}}>Reîncearcă</button></>}
  {!loading&&!loadError&&<>
   <form onSubmit={create}>
    <div className="two">
     <label>Cod<input value={code} onChange={event=>setCode(event.target.value)} placeholder="LANSARE20" minLength={3} maxLength={32} required autoComplete="off" spellCheck={false} aria-describedby="discount-code-hint"/></label>
     <label>Reducere (%)<input type="number" value={percentage} onChange={event=>setPercentage(event.target.value)} min={1} max={100} step={1} required /></label>
    </div>
    <p className="hint" id="discount-code-hint">3–32 de caractere, cu litere fără diacritice, cifre, cratimă sau linie de subliniere. Codurile se salvează cu majuscule.</p>
    <button type="submit" className="button" disabled={busy}>Creează codul</button>
   </form>
   {error&&<p role="alert">{error}</p>}
   {message&&<p role="status">{message}</p>}
   <h3>Coduri create</h3>
   {codes.length===0?<p>Nu ai creat încă niciun cod.</p>:codes.map(item=><div key={item.code} className="list-row">
    <div><strong style={{overflowWrap:'anywhere'}}>{item.code}</strong><p>{item.percent_off}% reducere · {item.active?'Activ':'Inactiv'}</p></div>
    <button type="button" className="button secondary" aria-label={(item.active?'Dezactivează ':'Activează ')+item.code} disabled={busy} onClick={()=>void toggle(item)}>{item.active?'Dezactivează':'Activează'}</button>
   </div>)}
  </>}
 </section>;
}
