export const planFeatures=[['planning','Configurare eveniment'],['tasks','Checklist'],['budget','Buget'],['vendors','Furnizori'],['guests','Invitați'],['guest_rsvp','RSVP'],['invitations','Invitații digitale'],['personal_sharing','Partajare invitații'],['seating','Planul meselor'],['reception','Recepție digitală'],['calendar','Calendar'],['gifts','Evidența darului'],['team','Colaboratori'],['activity','Jurnal de activitate'],['daily_digest','Rezumat zilnic'],['advanced_reminders','Remindere avansate'],['push','Notificări push']] as const;
export type PlanFeature=typeof planFeatures[number][0];
export type PublicPlan={code:string;label:string;price_ron:number;features:Partial<Record<PlanFeature,boolean>>};
export type PlanState={source:'legacy'|'selected'|'paid'|'unselected';plan?:string;owner?:boolean;features?:PublicPlan['features']};
export const featureLabel=(feature:PlanFeature)=>planFeatures.find(([key])=>key===feature)?.[1]??feature;
export const planAllows=(plan:PlanState,feature:PlanFeature)=>plan.source==='legacy'||plan.features?.[feature]===true;
