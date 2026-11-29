import {baptismModels} from './baptism-models';
import {coverHeadingFont,palettes,template} from './invitation-studio';
import {coverPhotoSources,demoUrl} from './studio-demo-media';

const plainModels:ReceptionPosterModel[]=[
 {id:'classic',name:'Classic Gold',paper:'#fffaf0',ink:'#70563d',line:'#c5a675',ornament:'✦'},
 {id:'botanical',name:'Botanical',paper:'#f3f7ef',ink:'#365844',line:'#829b79',ornament:'❧'},
 {id:'modern',name:'Minimal',paper:'#ffffff',ink:'#202020',line:'#777777',ornament:'—'},
 {id:'midnight',name:'Midnight',paper:'#17243a',ink:'#f5e6bf',line:'#c6a66b',ornament:'✧'},
 {id:'rose',name:'Romantic Rose',paper:'#fff1f3',ink:'#803f59',line:'#c990a2',ornament:'♡'},
];

export type ReceptionPosterModel={
 id:string;name:string;paper:string;ink:string;line:string;ornament:string;
 photo?:string;style?:string;font?:string;layout?:'top'|'frame'|'bottom';
};

const layouts=['top','frame','bottom'] as const;
function invitationModels(baptism:boolean):ReceptionPosterModel[]{
 const names=baptism?baptismModels.map(model=>model.name):palettes.map(([name])=>name);
 return names.map((name,index)=>{
  const doc=template(index,baptism);
  const cover=doc.blocks[0];
  const paper=doc.blocks[1];
  const key=cover.demoPhotos?.[0];
  return {
   id:'invitation-'+cover.templateStyle,name,style:cover.templateStyle,
   paper:paper.background,ink:paper.color,line:paper.color,ornament:baptism?'✦':'❦',
   photo:key?coverPhotoSources(demoUrl(key)).desktop:undefined,
   font:coverHeadingFont(cover),layout:layouts[index%layouts.length],
  };
 });
}

const weddingPosters=[...invitationModels(false),...plainModels];
const baptismPosters=[...invitationModels(true),...plainModels];

export function receptionPosterModels(baptism:boolean):readonly ReceptionPosterModel[]{
 return baptism?baptismPosters:weddingPosters;
}
