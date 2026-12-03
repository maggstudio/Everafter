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
 const rows=planFeatures.map(([key,label])=>{
  const firstIncluded=plans.findIndex(plan=>plan.features[key]===true);
  return {key,label,firstIncluded};
 }).sort((a,b)=>(a.firstIncluded<0?plans.length:a.firstIncluded)-(b.firstIncluded<0?plans.length:b.firstIncluded));
 return <><p className={styles.scrollHint}>Glisează lateral pentru a compara toate pachetele.</p><div className={styles.comparison} tabIndex={0} role="region" aria-label="Compară pachetele Wedly">
  <table className={styles.table}>
   <thead><tr>
    <th scope="col">Funcționalitate</th>
    {plans.map(plan=><th key={plan.code} scope="col" data-selected={plan.code===value}>
     <span className={styles.name}>{plan.label}</span>
     <span className={styles.price}>{new Intl.NumberFormat('ro-RO').format(plan.price_ron)} lei</span>
     <small>{plan.code==='combo'?'O nuntă și un botez':'Per eveniment'}</small>
     {plan.code==='combo'&&<small>Toate modulele Premium</small>}
     <button type="button" className={'button '+(plan.code===value?'':'secondary')} aria-pressed={plan.code===value} disabled={!canChoose(plan)} onClick={()=>onChoose(plan)}>
      {plan.code===value?'Selectat':plan.price_ron>0?'În curând':'Alege '+plan.label}
     </button>
    </th>)}
   </tr></thead>
   <tbody>{rows.map(({key,label,firstIncluded})=><tr key={key}>
    <th scope="row">{label}</th>
    {plans.map((plan,index)=>{
     const included=plan.features[key]===true;
     const highlight=index===firstIncluded&&(plan.code==='plus'||plan.code==='premium');
     return <td key={plan.code} data-selected={plan.code===value} aria-label={included?'Inclus':'Indisponibil'}>
      {included&&<span aria-hidden="true" className={highlight?styles.newCheck:undefined}>✓</span>}
     </td>;
    })}
   </tr>)}</tbody>
  </table>
 </div></>;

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
