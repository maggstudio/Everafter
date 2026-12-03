'use client';
import Link from 'next/link';
import {Suspense,useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {PlanCards,useCurrentPlan,usePlanCatalog} from '../components/EventPlans';
import {featureLabel,planFeatures,type PublicPlan} from '../../lib/event-plans';
import {supabase} from '../../lib/supabase';

function EventPackages(){
 const query=useSearchParams();
 const weddingId=query.get('wedding');
 const feature=planFeatures.find(([key])=>key===query.get('feature'))?.[0];
 const catalog=usePlanCatalog();
 const result=useCurrentPlan(weddingId);
 const [pending,setPending]=useState(false);
 const [message,setMessage]=useState('');
 const current=result?.plan;
 const back='/dashboard'+(weddingId?'?wedding='+encodeURIComponent(weddingId):'');
 const canChoose=(plan:PublicPlan)=>{
  if(!weddingId||pending||plan.price_ron!==0||!current?.owner||!['selected','unselected'].includes(current.source)||plan.code===current.plan)return false;
  const previous=catalog.plans.findIndex(p=>p.code===current.plan);
  return (previous<0||catalog.plans.indexOf(plan)>previous)&&Object.entries(current.features??{}).every(([key,enabled])=>!enabled||plan.features[key as keyof PublicPlan['features']]===true);
 };
 async function change(plan:PublicPlan){
  if(!supabase||!canChoose(plan))return;
  setPending(true);setMessage('');
  try{
   const {error}=await supabase.rpc('wedly_choose_free_plan',{p_wedding:weddingId,p_plan:plan.code});
   if(error){setMessage(error.code==='42501'?'Organizatorul evenimentului poate schimba pachetul.':error.message);return;}
   location.assign(back);
  }catch{setMessage('Pachetul nu a putut fi schimbat. Încearcă din nou.');}
  finally{setPending(false);}
 }
 return <main className="shell"><Link href={back}>Înapoi la eveniment</Link><section className="panel">
  <h1>Pachetele Wedly</h1>
  {feature&&<p>Verifică ce pachete includ <strong>{featureLabel(feature)}</strong>.</p>}
  {current?.source==='legacy'&&<p>Evenimentul tău beneficiază de accesul acordat anterior.</p>}
  {current?.source==='selected'&&<p>{current.owner?'Poți alege un pachet superior care păstrează funcțiile active.':'Organizatorul evenimentului poate schimba pachetul.'}</p>}
  {(catalog.loading||(weddingId&&!result))&&<p role="status">Se încarcă pachetele…</p>}
  {(!catalog.loading&&!catalog.available||result?.error)&&<p role="alert">Pachetele nu sunt disponibile momentan.</p>}
  <PlanCards plans={catalog.plans} value={current?.plan??''} onChoose={plan=>void change(plan)} canChoose={canChoose}/>
  {message&&<p role="alert">{message}</p>}
 </section></main>;
}
export default function PackagesPage(){return <Suspense fallback={<p role="status">Se încarcă pachetele…</p>}><EventPackages/></Suspense>;}
