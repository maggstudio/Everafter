'use client';
import {useState} from 'react';
import {supabase} from '../../lib/supabase';
type Plan={code:string;label:string;price_ron:number;enabled:boolean;features:Record<string,boolean>};
const modules=[['planning','Configurare eveniment'],['tasks','Checklist'],['budget','Buget'],['vendors','Furnizori'],['guests','Invitați'],['guest_rsvp','RSVP'],['invitations','Invitații digitale'],['personal_sharing','Partajare invitații'],['seating','Planul meselor'],['reception','Recepție digitală'],['calendar','Calendar'],['gifts','Evidența darului'],['team','Colaboratori'],['activity','Jurnal de activitate'],['daily_digest','Rezumat zilnic'],['advanced_reminders','Remindere avansate'],['push','Notificări push']];
export default function PlanEditor({plans,reload}:{plans:Plan[];reload:()=>Promise<void>}){
 const [code,setCode]=useState(''),[label,setLabel]=useState(''),[price,setPrice]=useState(''),[features,setFeatures]=useState<Record<string,boolean>>({}),[editing,setEditing]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 function choose(p?:Plan){setCode(p?.code||'');setLabel(p?.label||'');setPrice(p?String(p.price_ron):'');setFeatures(p?.features||{});setEditing(!!p);setMessage('')}
 async function save(e:React.FormEvent){e.preventDefault();if(!supabase||busy)return;setBusy(true);setMessage('');try{const {error}=await supabase.rpc('wedly_admin_save_plan',{p_code:code,p_label:label,p_price:Number(price),p_features:features});if(error)throw error;setMessage('Configurație salvată. Accesul public rămâne gratuit.');setEditing(true);await reload()}catch(e){setMessage('Salvarea a eșuat. Verifică migrarea plan_catalog_editor.sql.')}finally{setBusy(false)}}
 async function toggleSale(plan:Plan){
  if(!supabase||busy)return;
  setBusy(true);setMessage('');
  try{
   const {data,error}=await supabase.rpc('wedly_admin_set_paid_plan_enabled',{p_code:plan.code,p_enabled:!plan.enabled});
   if(error||data!==true){setMessage('Starea pachetului nu a putut fi salvată.');return;}
   await reload();
  }catch{setMessage('Starea pachetului nu a putut fi salvată.')}
  finally{setBusy(false);}
 }
 const selected=plans.find(plan=>plan.code===code);
 return <section className="panel"><h2>Monetizare viitoare</h2><p><strong>Mod lansare gratuită.</strong> Aceste definiții sunt private și nu limitează accesul utilizatorilor. Plățile sunt dezactivate.</p><div className="row-controls">{plans.map(p=><button key={p.code} className="button secondary" type="button" onClick={()=>choose(p)}>{p.label}</button>)}<button className="button secondary" type="button" onClick={()=>choose()}>+ Pachet nou</button></div>{selected&&selected.price_ron>0&&<div className="row-controls"><span>{selected.enabled?'Pregătit pentru vânzare':'Indisponibil pentru vânzare'}</span><button type="button" className="button secondary" disabled={busy} onClick={()=>void toggleSale(selected)}>{selected.enabled?'Retrage din catalogul de plată':'Include în catalogul de plată'}</button></div>}<form onSubmit={save}><div className="two"><label>Cod intern<input required pattern="[a-z][a-z0-9_-]{0,39}" value={code} readOnly={editing} onChange={e=>setCode(e.target.value)}/></label><label>Nume<input required maxLength={80} value={label} onChange={e=>setLabel(e.target.value)}/></label><label>Preț viitor (lei / eveniment)<input required type="number" min="0" max="100000" step="1" value={price} onChange={e=>setPrice(e.target.value.replace(/^0+(?=\d)/,''))}/></label></div><h3>Module incluse</h3>{modules.map(([id,name])=><label className="check-row" key={id}><span>{name}</span><input type="checkbox" checked={!!features[id]} onChange={e=>setFeatures(f=>({...f,[id]:e.target.checked}))}/></label>)}<button className="button" disabled={busy}>{busy?'Se salvează...':'Salvează definiția'}</button>{message&&<p role="status">{message}</p>}</form></section>
}
