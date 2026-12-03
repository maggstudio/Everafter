export const planFeatures=[['planning','Configurare eveniment'],['tasks','Checklist'],['budget','Buget'],['vendors','Furnizori'],['guests','Invitați'],['guest_rsvp','RSVP'],['invitations','Invitații digitale'],['personal_sharing','Partajare invitații'],['seating','Planul meselor'],['reception','Recepție digitală'],['calendar','Calendar'],['gifts','Evidența darului'],['team','Colaboratori'],['activity','Jurnal de activitate'],['daily_digest','Rezumat zilnic'],['advanced_reminders','Remindere avansate'],['push','Notificări push']] as const;
export type PlanFeature=typeof planFeatures[number][0];
export type PublicPlan={code:string;label:string;price_ron:number;features:Partial<Record<PlanFeature,boolean>>};
export type PlanState={source:'legacy'|'selected'|'paid'|'unselected';plan?:string;owner?:boolean;features?:PublicPlan['features']};
export const featureLabel=(feature:PlanFeature)=>planFeatures.find(([key])=>key===feature)?.[1]??feature;
export const planAllows=(plan:PlanState,feature:PlanFeature)=>plan.source==='legacy'||plan.features?.[feature]===true;

export const planFeatureDescriptions:Record<PlanFeature,string>={
 planning:'Configurezi tipul evenimentului, data, localitatea și locațiile pentru ceremonii și petrecere.',
 tasks:'Pornești de la un checklist și adaugi sarcini, termene, priorități și responsabili.',
 budget:'Stabilești bugetul, înregistrezi cheltuielile și urmărești cât ai folosit și cât mai ai disponibil.',
 vendors:'Ții la un loc datele de contact ale furnizorilor, costurile și scadențele plăților.',
 guests:'Adaugi invitați sau familii, îi grupezi și urmărești statusul și numărul de persoane.',
 guest_rsvp:'Invitații răspund online, iar tu vezi confirmările, refuzurile și numărul de persoane în lista evenimentului.',
 invitations:'Alegi un model de invitație digitală, personalizezi textele și imaginile și vezi cum va arăta invitația.',
 personal_sharing:'Distribui un link individual de invitație prin WhatsApp, email sau alte aplicații de mesagerie.',
 seating:'Creezi mesele, repartizezi invitații și poți tipări planul meselor.',
 reception:'Pregătești afișul cu QR. Invitații își pot găsi masa, iar tu urmărești sosirile în timp real.',
 calendar:'Organizezi programările și întâlnirile importante într-un calendar al evenimentului.',
 gifts:'Înregistrezi darurile la finalul evenimentului și urmărești totalurile pe monede.',
 team:'Inviți persoane să te ajute cu organizarea și alegi ce pot vedea sau modifica.',
 activity:'Vezi modificările recente din eveniment și cine le-a făcut.',
 daily_digest:'Primești un rezumat al noutăților și al lucrurilor care cer atenție, la ora aleasă de tine.',
 advanced_reminders:'Identifici invitații care încă nu au răspuns și le trimiți o reamintire din WhatsApp.',
 push:'Primești pe dispozitiv alerte pentru confirmări, sarcini, programări sau scadențe, în funcție de preferințe.',
};
