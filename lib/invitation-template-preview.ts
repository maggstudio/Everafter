import type {StudioContext} from '../app/components/InvitationRenderer';
import {baptismModel} from './baptism-models';
import {defaultWedding,type Wedding} from './demo';
import {prepareVenues} from './event-venues';
import {autumnModelIndex,summerModelIndex} from './studio-demo-media';
import {template,type StudioDocument} from './invitation-studio';

export function templatePreview(index:number,baptism:boolean):{doc:StudioDocument;context:StudioContext;sample:true}{
 const year=new Date().getUTCFullYear()+1;
 const dateSuffix=baptism?'-06-19':index===autumnModelIndex?'-10-09':index===summerModelIndex?'-07-17':'-06-19';
 const isoDate=year+dateSuffix;
 const city='Brașov';
 const wedding:Wedding={
  ...defaultWedding,eventType:baptism?'baptism':'wedding',date:isoDate,city,
  venues:{
   civil:{venue:'Casa Căsătoriilor',address:'Piața Sfatului, Brașov',date:isoDate,time:'13:00'},
   church:{venue:'Biserica Sfântul Nicolae',address:'Piața Unirii, Brașov',date:isoDate,time:'15:00'},
   restaurant:{venue:'Grădina de la Poalele Tâmpei',address:'Aleea Tiberiu Brediceanu, Brașov',date:isoDate,time:'18:00'},
  },
 };
 const doc=prepareVenues(template(index,baptism),wedding);
 const family=baptism
  ? [{label:'Părinții',names:'Elena și Radu Stoica'},{label:'Nașii',names:'Mara și Victor Dobre'},{label:'Bunicii',names:'Ioana și Mihai Stoica | Ana și Dan Marin'}]
  : [{label:'Părinții miresei',names:'Ioana și Mihai Petrescu'},{label:'Părinții mirelui',names:'Ana și Dan Ionescu'},{label:'Nașii',names:'Mara și Victor Dobre'}];
 const sampleChild=baptism&&baptismModel(index).group==='fetițe'?'Sofia':'Luca';
 const context:StudioContext={
  eventName:baptism?'Botezul lui '+sampleChild:'Irina & Matei',
  date:new Intl.DateTimeFormat('ro-RO',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(isoDate+'T12:00:00Z')),
  isoDate,city,time:'18:00',location:'Grădina de la Poalele Tâmpei',family,
  headline:baptism?'Vă invităm la botezul lui '+sampleChild+'.':'Vă invităm să sărbătorim împreună.',
  message:baptism?'Vă așteptăm cu drag să sărbătorim botezul în familie.':'Ne-ar bucura să fim împreună în ziua nunții.',
  guest:'Alex Popescu',
 };
 if(doc.rsvp)doc.rsvp={...doc.rsvp,questions:[
  {id:'demo-menu',label:'Ai o preferință pentru meniu?',kind:'text',required:false},
  {id:'demo-transport',label:'Ai nevoie de transport la petrecere?',kind:'yesno',required:false},
 ]};
 return {doc,context,sample:true};
}
