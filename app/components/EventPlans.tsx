'use client';
import Link from 'next/link';
import {useEffect,useState,type ReactNode} from 'react';
import {supabase} from '../../lib/supabase';
import {featureLabel,planAllows,planFeatures,type PublicPlan,type PlanState,type PlanFeature} from '../../lib/event-plans';
import styles from './event-plans.module.css';

export function usePlanCatalog(){
 const [catalog,setCatalog]=useState<{plans:PublicPlan[];loading:boolean;available:boolean;error:boolean}>({plans:[],loading:true,available:false,error:false});
 useEffect(()=>{
  let active=true;
  if(!supabase){setCatalog({plans:[],loading:false,available:false,error:true});return;}
  void supabase.rpc('wedly_public_plans').then(({data,error})=>{
   if(active)setCatalog({plans:(data||[]) as PublicPlan[],loading:false,available:!error,error:!!error&&error.code!=='PGRST202'});
  });
  return()=>{active=false;};
 },[]);
 return catalog;
}

export function useCurrentPlan(weddingId:string|null){
 const [result,setResult]=useState<{id:string;plan:PlanState|null;error:boolean}>();
 useEffect(()=>{
  let active=true;
  if(!weddingId||!supabase)return;
  void supabase.rpc('wedly_current_plan',{p_wedding:weddingId}).then(({data,error})=>{
   if(active)setResult({id:weddingId,plan:error?.code==='PGRST202'?{source:'legacy'}:data as PlanState|null,error:!!error&&error.code!=='PGRST202'});
  });
  return()=>{active=false;};
 },[weddingId]);
 return weddingId&&result?.id===weddingId?result:undefined;
}

export function PlanCards({plans,value,onChoose,canChoose=(plan)=>plan.price_ron===0}:{plans:PublicPlan[];value:string;onChoose:(plan:PublicPlan)=>void;canChoose?:(plan:PublicPlan)=>boolean}){
 return <div className={styles.grid} aria-label="Pachetele Wedly">
 {plans.map((plan,index)=>{
  const previous=plans[index-1];
  const selected=plan.code===value;
  return <article key={plan.code} className={styles.card} data-selected={selected}>
   <h3>{plan.label}</h3>
   <p className={styles.price}>{new Intl.NumberFormat('ro-RO').format(plan.price_ron)} lei <small>/ eveniment</small></p>
   <ul>{planFeatures.filter(([key])=>plan.features[key]).map(([key,label])=>{
    const added=!!previous&&!previous.features[key];
    return <li key={key} className={added?styles.added:undefined}><span aria-hidden="true">{added?'+':'✓'}</span> {label}{added&&<small>În plus</small>}</li>;
   })}</ul>
   <button type="button" className={'button '+(selected?'':'secondary')} aria-pressed={selected} disabled={!canChoose(plan)} onClick={()=>onChoose(plan)}>
    {selected?'Pachet selectat':plan.price_ron>0?'Disponibil după activarea plăților':'Alege '+plan.label}
   </button>
  </article>;
 })}
 </div>;
}

export function UpgradeNotice({feature,weddingId}:{feature:PlanFeature;weddingId:string}){
 const target='/pachete?wedding='+encodeURIComponent(weddingId)+'&feature='+encodeURIComponent(feature);
 return <section className="panel"><h2>{featureLabel(feature)}</h2><p>Funcția este disponibilă prin upgrade la un pachet care o include.</p><Link className="button" href={target}>Vezi pachetele și fă upgrade</Link></section>;
}

export function EventPlanGate({feature,weddingId,children}:{feature:PlanFeature;weddingId:string|null;children:ReactNode}){
 const result=useCurrentPlan(weddingId);
 if(!weddingId)return <>{children}</>;
 if(!result)return <p role="status">Se verifică pachetul…</p>;
 if(result.error||!result.plan)return <p role="alert">Pachetul nu a putut fi verificat. Reîncarcă pagina.</p>;
 return planAllows(result.plan,feature)?<>{children}</>:<UpgradeNotice feature={feature} weddingId={weddingId}/>;
}
