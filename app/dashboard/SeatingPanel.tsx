'use client';
import Link from 'next/link';
import {ChevronDown,UsersRound} from 'lucide-react';
import styles from './seating.module.css';
import FormModal from '../components/FormModal';
import {useState} from 'react';
import {useStore} from '../../lib/store';
import RoomPlan from './RoomPlan';
import type {Guest,SeatingTable} from '../../lib/demo';

const count=(g:Guest)=>Number.isInteger(g.partySize)&&g.partySize!>0?g.partySize!:1;
export default function SeatingPanel({unlimitedTables}:{unlimitedTables:boolean}){
 const {data,setData,can,weddingId}=useStore();
 const [showTableForm,setShowTableForm]=useState(false);
 const [editing,setEditing]=useState<string|null>(null);
 const [name,setName]=useState('');
 const [capacity,setCapacity]=useState('10');
 const [error,setError]=useState('');
 const [includePending,setIncludePending]=useState(true);
 if(!can('guests','read')||!can('wedding','read'))return <section className="panel"><p>Nu ai acces la planificarea meselor.</p></section>;
 const writable=can('wedding','write');
 const tables=data.wedding.seatingTables||[];
 const reachedLimit=!unlimitedTables&&tables.length>=3;
 const guests=data.guests;
 const eligible=guests.filter(g=>g.status!=='refuzat'&&(includePending||g.status==='confirmat'));
 const guestById=new Map(guests.map(g=>[g.id,g]));
 const assignedIds=new Set(tables.flatMap(t=>t.guestIds));
 const occupied=(t:SeatingTable)=>t.guestIds.reduce((sum,id)=>sum+(guestById.has(id)?count(guestById.get(id)!):0),0);
 const allocated=eligible.filter(g=>assignedIds.has(g.id)).reduce((sum,g)=>sum+count(g),0);
 const total=eligible.reduce((sum,g)=>sum+count(g),0);
 const update=(next:SeatingTable[])=>setData(d=>({...d,wedding:{...d.wedding,seatingTables:next}}));
 const add=(event:React.FormEvent)=>{event.preventDefault();if(!writable||(!editing&&reachedLimit))return;setError('');const seats=Number(capacity);if(!name.trim()||!Number.isInteger(seats)||seats<1||seats>1000){setError('Completează numele și o capacitate între 1 și 1000.');return}if(tables.some(t=>t.id!==editing&&t.name.toLocaleLowerCase('ro')===name.trim().toLocaleLowerCase('ro'))){setError('Există deja o masă cu acest nume.');return}const existing=tables.find(t=>t.id===editing);if(existing&&seats<occupied(existing)){setError('Capacitatea nu poate fi mai mică decât locurile ocupate.');return}update(existing?tables.map(t=>t.id===editing?{...t,name:name.trim().slice(0,80),capacity:seats}:t):[...tables,{id:crypto.randomUUID(),name:name.trim().slice(0,80),capacity:seats,guestIds:[]}]);setName('');setEditing(null);setShowTableForm(false)};
 const move=(guestId:string,destination:string)=>{if(!writable)return;setError('');const guest=guestById.get(guestId);if(!guest||guest.status==='refuzat'){setError('Invitatul nu este disponibil pentru alocare.');return}const target=tables.find(t=>t.id===destination);if(target&&occupied(target)+count(guest)>target.capacity&&!target.guestIds.includes(guestId)){setError('Masa '+target.name+' nu are suficiente locuri pentru întregul grup.');return}update(tables.map(t=>({...t,guestIds:destination===t.id?[...t.guestIds.filter(id=>id!==guestId),guestId]:t.guestIds.filter(id=>id!==guestId)})))};
 const printSeating=()=>{const esc=(v:string)=>v.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]||ch));const event=[data.wedding.first,data.wedding.second].filter(Boolean).join(' & ');const rows=tables.map(t=>'<h2>'+esc(t.name)+' — '+occupied(t)+' / '+t.capacity+' locuri</h2><table><thead><tr><th>Invitat / familie</th><th>Persoane</th><th>Status</th></tr></thead><tbody>'+t.guestIds.map(id=>{const g=guestById.get(id);return g?'<tr><td>'+esc(g.name)+'</td><td>'+count(g)+'</td><td>'+esc(g.status)+'</td></tr>':''}).join('')+'</tbody></table>').join('');const popup=window.open('','_blank');if(!popup){window.alert('Permite ferestrele pop-up pentru imprimare.');return}popup.document.open();popup.document.write('<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Așezarea la mese - WEDLY</title><style>@page{size:A4;margin:14mm}body{font:12px Arial,sans-serif;color:#29242a}h1{font-size:22px}h2{font-size:16px;margin:22px 0 8px;break-after:avoid}table{width:100%;border-collapse:collapse;margin-bottom:12px}th,td{text-align:left;padding:8px;border-bottom:1px solid #ddd}th{background:#f4edf2}tr{break-inside:avoid}.no-print{margin-bottom:18px}@media print{.no-print{display:none}}@media screen{body{max-width:850px;margin:30px auto;padding:0 20px}}</style></head><body><button class="no-print" onclick="window.print()">Printează / Salvează PDF</button><div style="border-bottom:1px solid #e8dce5;padding-bottom:15px;margin-bottom:20px"><img src="'+window.location.origin+'/brand/wedly-logo.svg" alt="WEDLY" style="width:220px;height:auto"></div><h1>Așezarea la mese</h1><p>'+esc(event)+' · '+esc(data.wedding.city)+' · '+esc(data.wedding.date)+'</p>'+rows+'</body></html>');popup.document.close();popup.focus();};
 const editTable=(table:SeatingTable)=>{setEditing(table.id);setName(table.name);setCapacity(String(table.capacity));setError('');setShowTableForm(true)};
 return <section className="panel"><div className="module-head"><h2>Planificarea meselor</h2><button type="button" className="button secondary" onClick={printSeating} disabled={tables.length===0}>Printează / Salvează PDF</button>{writable&&!reachedLimit&&<button type="button" className="button" onClick={()=>{setEditing(null);setName('');setCapacity('10');setError('');setShowTableForm(true)}}>+ Adaugă masă</button>}</div><p>Organizează invitații pe mese. Fiecare invitat sau familie ocupă numărul de locuri din lista de invitați.</p>
 {!unlimitedTables&&<p className={reachedLimit?styles.limitNotice:"hint"} role={reachedLimit?"status":undefined}>Pachetul Free include până la 3 mese.{reachedLimit&&weddingId&&<> <Link href={'/pachete?wedding='+encodeURIComponent(weddingId)+'&feature=seating'}>Treci la WEDLY Extra pentru mai multe mese</Link>.</>}</p>}
 <div className="stats"><article><span>Mese</span><strong>{tables.length}</strong></article><article><span>Locuri disponibile</span><strong>{tables.reduce((s,t)=>s+t.capacity,0)}</strong></article><article><span>Persoane alocate</span><strong>{allocated}</strong></article><article><span>Persoane nealocate</span><strong>{total-allocated}</strong></article></div>
 <label className="seating-toggle"><input type="checkbox" checked={includePending} onChange={e=>setIncludePending(e.target.checked)}/> Include invitații în așteptarea confirmării în statistici și în lista de alocare</label>
 {!showTableForm&&error&&<p className="v09-warning" role="alert">{error}</p>}
 {writable&&showTableForm&&(!!editing||!reachedLimit)&&<FormModal title={editing?'Editează masa':'Adaugă masă'} onClose={()=>{setShowTableForm(false);setError('')}}><form className="inline-form" onSubmit={add}><label>Numele mesei<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Ex: Masa 1"/></label><label>Locuri<input required type="number" min="1" max="1000" step="1" value={capacity} onChange={e=>setCapacity(e.target.value.replace(/^0+(?=\d)/,''))}/></label><button className="button" type="submit">{editing?'Salvează':'Adaugă masă'}</button>{error&&<p role="alert">{error}</p>}</form></FormModal>}
 <RoomPlan key={weddingId}/>
 <h3>Invitați nealocați</h3>{eligible.filter(g=>!assignedIds.has(g.id)).length===0?<p>Nu există invitați nealocați în selecția curentă.</p>:eligible.filter(g=>!assignedIds.has(g.id)).map(g=><div className="list-row" key={g.id}><span>{g.name}<small>{count(g)} {count(g)===1?'loc':'locuri'} · {g.status}</small></span>{writable&&<select aria-label={'Alocă '+g.name} value="" onChange={e=>move(g.id,e.target.value)}><option value="">Alege masa</option>{tables.filter(t=>t.capacity-occupied(t)>=count(g)).map(t=><option value={t.id} key={t.id}>{t.name} · {t.capacity-occupied(t)} libere</option>)}</select>}</div>)}
 {tables.length>0&&<section className={styles.list} aria-label="Lista meselor">
  <h3>Lista meselor</h3>
  {tables.map((table,index)=>{
   const used=occupied(table);
   return <details className={styles.tableCard} key={table.id}>
    <summary className={styles.tableSummary}>
     <span className={styles.tableNumber} aria-hidden="true">{index+1}</span>
     <span className={styles.tableIdentity}><strong>{table.name}</strong><small>{used} / {table.capacity} locuri ocupate</small></span>
     <UsersRound size={17} aria-hidden="true"/><ChevronDown className={styles.chevron} size={20} aria-hidden="true"/>
    </summary>
    <div className={styles.tableBody}>
     <div className="progress" role="progressbar" aria-label={'Ocupare '+table.name} aria-valuenow={Math.min(used,table.capacity)} aria-valuemax={table.capacity}><span style={{width:Math.min(100,used/table.capacity*100)+'%'}}/></div>
     {writable&&<div className={styles.tableActions}>
      <button type="button" className="button secondary" onClick={()=>editTable(table)}>Editează masa</button>
      <button type="button" className="text-button" onClick={()=>{if(window.confirm('Ștergi masa „'+table.name+'”? Invitații vor deveni nealocați.'))update(tables.filter(item=>item.id!==table.id));}}>Șterge masa</button>
     </div>}
     {table.guestIds.length===0&&<p>Masa este liberă.</p>}
     {table.guestIds.map(id=>{
      const guest=guestById.get(id);
      if(!guest)return <p className="hint" key={id}>Un invitat șters nu mai există în listă.</p>;
      return <div className="list-row" key={id}>
       <span>{guest.name}<small>{count(guest)} {count(guest)===1?'loc':'locuri'} · {guest.status}</small></span>
       {writable&&<select aria-label={'Mută '+guest.name} value={table.id} onChange={event=>move(id,event.target.value)}>
        <option value={table.id}>{table.name}</option><option value="">Nealocat</option>
        {tables.filter(other=>other.id!==table.id&&other.capacity-occupied(other)>=count(guest)).map(other=><option key={other.id} value={other.id}>{other.name}</option>)}
       </select>}
      </div>;
     })}
    </div>
   </details>;
  })}
 </section>}
 {tables.length===0&&<p>Adaugă prima masă pentru a începe așezarea invitaților.</p>}
 <p className="hint">Planul este salvat în configurația evenimentului. Modificarea numărului de persoane sau a statusului RSVP poate afecta ulterior ocuparea meselor; verifică planul după actualizarea listei.</p>
 </section>;
}
