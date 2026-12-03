import type {SupabaseClient} from '@supabase/supabase-js';

export type SimpleRsvp={simple:true;eventName:string|null;isoDate:string|null;city:string|null};

export async function simpleRsvp(client:SupabaseClient,token:string):Promise<SimpleRsvp|null>{
 if(!token||token.length>512)return null;
 const {data,error}=await client.rpc('wedly_public_simple_rsvp',{p_token:token});
 if(error&&error.code!=='PGRST202')throw new Error('RSVP configuration unavailable');
 return data?.simple===true?data as SimpleRsvp:null;
}
