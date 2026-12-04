import type {SupabaseClient} from '@supabase/supabase-js';
import {hasEventPlan,planAllows,type PlanFeature,type PlanState} from './event-plans';

export async function organizerFeatureAllowed(client:SupabaseClient,weddingId:string,feature:PlanFeature){
 const {data,error}=await client.rpc('wedly_current_plan',{p_wedding:weddingId});
 return error?.code==='PGRST202'||(!error&&!!data&&planAllows(data as PlanState,feature));
}

export async function publicEventFeatureAllowed(client:SupabaseClient,weddingId:string,feature:PlanFeature){
 const {data,error}=await client.rpc('wedly_plan_allows',{p_wedding:weddingId,p_feature:feature});
 return error?.code==='PGRST202'||(!error&&data===true);
}

export async function organizerHasEventPlan(client:SupabaseClient,weddingId:string){
 const {data,error}=await client.rpc('wedly_current_plan',{p_wedding:weddingId});
 return error?.code==='PGRST202'||(!error&&!!data&&hasEventPlan(data as PlanState));
}

export async function digitalRsvpAllowed(client:SupabaseClient,token:string){
 const {data,error}=await client.rpc('wedly_digital_rsvp_allowed',{p_token:token});
 return error?.code==='PGRST202'||(!error&&data===true);
}
