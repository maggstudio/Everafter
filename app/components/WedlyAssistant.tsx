'use client';
import Link from 'next/link';
import {CircleHelp,X} from 'lucide-react';
import {createContext,useContext,useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {supabase} from '../../lib/supabase';
import {catalogAnswer,findGuides,normalizeHelp,starterQuestions} from '../../lib/wedly-help';
import type {PublicPlan} from '../../lib/event-plans';
import styles from './wedly-assistant.module.css';

type Result={title:string;steps:string[];links?:{label:string;href:string}[];choices?:string[]};
type Turn={question:string;answer:Result|null};
const OpenHelp=createContext<(()=>void)|null>(null);

export function WedlyAssistantButton({floating=false}:{floating?:boolean}){
 const open=useContext(OpenHelp);
 return <button type="button" className={'notification-bell '+(floating?styles.floating:'')} data-wedly-help-inline={floating?undefined:true}
  aria-label="Deschide Asistentul Wedly" title="Asistent Wedly" aria-haspopup="dialog" onClick={()=>open?.()}><CircleHelp size={22} aria-hidden="true"/></button>;
}

async function resolveQuestion(question:string):Promise<Result>{
 const matches=findGuides(question);
 const normalized=normalizeHelp(question);
 const packages=matches.find(guide=>guide.href==='/pachete');
 const wantsCatalog=!!packages&&(matches.length===1||/\b(ce include|ce contine|pret|costa|care pachet|ce pachet|in ce pachet|diferenta)\b/.test(normalized));
 if(wantsCatalog&&packages){
  try{
   if(supabase){
    const {data,error}=await supabase.rpc('wedly_public_plans');
    if(!error&&Array.isArray(data)&&data.length>0){
     return {title:'Catalogul Wedly',steps:catalogAnswer(question,data as PublicPlan[]),links:[{label:'Compară pachetele',href:'/pachete'}]};
    }
   }
  }catch{}
  return {title:packages.title,steps:['Catalogul nu se poate încărca acum.',...packages.steps],links:[{label:'Deschide pachetele',href:'/pachete'}]};
 }
 if(matches.length>1)return {title:'La ce te referi?',steps:[],choices:matches.map(guide=>guide.title)};
 if(matches.length===1){
  const [guide]=matches;
  return {title:guide.title,steps:guide.steps,links:[{label:'Deschide secțiunea',href:guide.href}]};
 }
 return {title:'Nu am găsit un ghid pentru această întrebare',steps:['Pot răspunde la întrebări despre folosirea Wedly. Încearcă să numești funcția sau secțiunea care te interesează.'],links:[{label:'Contactează suportul Wedly',href:'/contact'}]};
}

export default function WedlyAssistant({children}:{children:ReactNode}){
 const pathname=usePathname();
 const [open,setOpen]=useState(false),[input,setInput]=useState('');
 const [turns,setTurns]=useState<Turn[]>([]),[busy,setBusy]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),log=useRef<HTMLDivElement>(null),latest=useRef<HTMLDivElement>(null);
 const title=useId();
 useEffect(()=>{
  if(open&&!dialog.current?.open)dialog.current?.showModal();
 },[open]);
 useEffect(()=>{
  if(!open||!log.current||!latest.current)return;
  log.current.scrollTop+=latest.current.getBoundingClientRect().top-log.current.getBoundingClientRect().top;
 },[turns,open]);
 useEffect(()=>{dialog.current?.close();},[pathname]);

 async function ask(question:string){
  const value=question.trim();
  if(!value||busy)return;
  setBusy(true);setInput('');
  setTurns(items=>[...items.slice(-11),{question:value,answer:null}]);
  try{
   const answer=await resolveQuestion(value);
   setTurns(items=>items.map((item,index)=>index===items.length-1?{...item,answer}:item));
  }finally{setBusy(false);}
 }
 function contextualLink(href:string){
  if(typeof window==='undefined'||!/^\/(dashboard|setup|team|pachete)(?:\?|$)/.test(href))return href;
  const event=new URLSearchParams(location.search).get('wedding');
  if(!event)return href;
  return href+(href.includes('?')?'&':'?')+'wedding='+encodeURIComponent(event);
 }
 return <OpenHelp.Provider value={()=>setOpen(true)}>
  {children}
  <WedlyAssistantButton floating/>
  <dialog ref={dialog} className={styles.dialog} aria-labelledby={title}
   onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}}>
   <div className={styles.panel}>
    <header className={styles.header}>
     <h2 id={title}>Asistent Wedly</h2>
     <button type="button" aria-label="Închide asistentul" className={styles.close} onClick={()=>dialog.current?.close()}><X size={22} aria-hidden="true"/></button>
    </header>
    <div ref={log} className={styles.log} role="log" aria-live="polite">
     {!turns.length&&<>
      <p>Cu ce te pot ajuta în Wedly?</p>
      <div className={styles.suggestions}>{starterQuestions.map(question=><button type="button" key={question} onClick={()=>void ask(question)}>{question}</button>)}</div>
     </>}
     {turns.map(({question,answer},index)=><div className={styles.turn} key={index} ref={index===turns.length-1?latest:undefined}>
      <p className={styles.question}>{question}</p>
      {answer?<div className={styles.answer}><strong>{answer.title}</strong>
       {answer.steps.length>0&&<ol>{answer.steps.map(step=><li key={step}>{step}</li>)}</ol>}
       {answer.links?.map(link=><Link key={link.href} href={contextualLink(link.href)} onClick={()=>dialog.current?.close()}>{link.label}</Link>)}
       {answer.choices&&<div className={styles.suggestions}>{answer.choices.map(choice=><button key={choice} type="button" disabled={busy} onClick={()=>void ask(choice)}>{choice}</button>)}</div>}
      </div>:<p role="status">Caut în ghidurile Wedly…</p>}
     </div>)}
    </div>
    <form className={styles.form} onSubmit={event=>{event.preventDefault();void ask(input);}}>
     <label className={styles.input}>Întrebarea ta<input value={input} onChange={event=>setInput(event.target.value)} maxLength={240} placeholder="Cum folosesc…?" /></label>
     <button type="submit" className="button" disabled={busy||!input.trim()}>Trimite</button>
    </form>
   </div>
  </dialog>
 </OpenHelp.Provider>;
}
