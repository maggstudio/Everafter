import type {SupabaseClient} from '@supabase/supabase-js';
import {planAllows,type PlanFeature,type PlanState} from './event-plans';

export async function organizerFeatureAllowed(client:SupabaseClient,weddingId:string,feature:PlanFeature){
 const {data,error}=await client.rpc('wedly_current_plan',{p_wedding:weddingId});
 return error?.code==='PGRST202'||(!error&&!!data&&planAllows(data as PlanState,feature));
}

export async function publicEventFeatureAllowed(client:SupabaseClient,weddingId:string,feature:PlanFeature){
 const {data,error}=await client.rpc('wedly_plan_allows',{p_wedding:weddingId,p_feature:feature});
 return error?.code==='PGRST202'||(!error&&data===true);
}
