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
 if(!plans.length)return null;
 return <div className={styles.grid} aria-label="Pachetele Wedly">
  {plans.map((plan,index)=>{
   const selected=plan.code===value;
   const included=planFeatures.filter(([key])=>plan.features[key]===true);
   const base=plans.slice(0,index).reverse().find(earlier=>{
    const previous=planFeatures.filter(([key])=>earlier.features[key]===true);
    return previous.length>0&&previous.every(([key])=>plan.features[key]===true);
   });
   const features=included.filter(([key])=>base?.features[key]!==true);
   const combo=plan.code==='combo';
   return <article className={styles.card} key={plan.code} data-selected={selected}>
    <header className={styles.heading}>
     <h3>{plan.label}</h3>
     <p className={styles.price}>{new Intl.NumberFormat('ro-RO').format(plan.price_ron)} lei</p>
     <p className={styles.scope}>{combo?'2 evenimente: nuntă și botez':'Per eveniment'}</p>
    </header>
    {combo?<p className={styles.inherits}>Tot din Premium pentru 2 evenimente</p>:base&&<p className={styles.inherits}>Tot din {base.label}{features.length>0&&', plus'}</p>}
    {!combo&&features.length>0&&<ul className={styles.features}>
     {features.map(([key,label])=><li key={key}><span className={styles.check} data-added={!!base} aria-hidden="true">✓</span><span>{label}</span></li>)}
    </ul>}
    <button type="button" className={'button '+(selected?'':'secondary')} aria-pressed={selected} disabled={!canChoose(plan)} onClick={()=>onChoose(plan)}>
     {selected?'Pachet selectat':plan.price_ron>0?'În curând':'Alege '+plan.label}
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
