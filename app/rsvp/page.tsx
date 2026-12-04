import {digitalRsvpAllowed} from '../../lib/plan-server';
import type {Metadata} from 'next';
import {createClient} from '@supabase/supabase-js';
import {liveInvitation} from '../../lib/live-invitation';
import {simpleRsvp} from '../../lib/simple-rsvp';
import {verifyPublicInvitation} from '../../lib/public-invitation';
import RsvpContent from './RsvpContent';

type Props={searchParams:Promise<{token?:string|string[];invite?:string|string[]}>};

export async function generateMetadata({searchParams}:Props):Promise<Metadata>{
 const {token,invite}=await searchParams;
 let name='';
 try{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(url&&key&&typeof token==='string'&&/^[a-f0-9]{64}$/i.test(token)){
   const client=createClient(url,key,{auth:{persistSession:false}});
   const simple=await simpleRsvp(client,token);
   const live=simple?null:await liveInvitation(token);
   const details=simple||live;
   if(details)name=details.eventName||'';
   else if(typeof invite==='string'){
    const signed=verifyPublicInvitation(invite,token);
    if(signed){
     const {data}=await client.rpc('rsvp_view',{p_token:token});
     if(data&&await digitalRsvpAllowed(client,token))name=signed.eventName;
    }
   }
  }
 }catch{
  // Metadata failure must not block opening the response form.
 }
 name=name.replace(/\s+/g,' ').trim().slice(0,120);
 const title=name?'Confirmă participarea · '+name:'Confirmă participarea';
 const description='Deschide formularul RSVP pentru a răspunde organizatorului.';
 return {
  title,
  description,
  robots:{index:false,follow:false,noarchive:true},
  openGraph:{type:'website',locale:'ro_RO',siteName:'WEDLY',title,description,
   images:[{url:'/pwa/icon/512',width:512,height:512,type:'image/png',alt:'Logo WEDLY'}]},
 };
}

export default function RsvpPage(){return <RsvpContent/>;}
