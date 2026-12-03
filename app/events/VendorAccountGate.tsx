'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {supabase} from '../../lib/supabase';
import AuthLoading from '../components/AuthLoading';

export default function VendorAccountGate({children}:{children:ReactNode}){
 const [status,setStatus]=useState<'checking'|'events'|'error'>('checking');
 useEffect(()=>{
  let active=true;
  async function check(){
   try{
    if(!supabase)throw Error();
    const {data,error}=await supabase.rpc('wedly_vendor_portal_status');
    if(!active)return;
    if(error&&error.code!=='PGRST202')throw error;
    if(data===true)location.replace('/furnizori/panou');
    else setStatus('events');
   }catch{if(active)setStatus('error');}
  }
  void check();
  return()=>{active=false;};
 },[]);
 if(status==='checking')return <AuthLoading message="Se deschide contul…"/>;
 if(status==='error')return <main className="shell narrow"><section className="panel"><p role="alert">Contul nu a putut fi încărcat.</p><button className="button" onClick={()=>location.reload()}>Reîncearcă</button></section></main>;
 return <>{children}</>;
}
