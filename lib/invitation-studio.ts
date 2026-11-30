import {baptismEditorial,baptismModel,baptismStyles} from './baptism-models';
import {sanitizeOnlinePhoto,type OnlinePhoto} from './online-invitation-photos';
import {bohoModelIndex,springModelIndex,summerModelIndex,autumnModelIndex,defaultMedia,isDemoMedia,type DemoMediaKey} from './studio-demo-media';
export const kinds=['cover','text','family','countdown','location','schedule','photo','gallery','divider','rsvp','faq','dresscode','accommodation','closing'] as const;
export type Kind=typeof kinds[number];
export const templateStyles=["classic","editorial","botanical","cinema","romantic","terracotta","champagne","royal","cloud","star","pop","disco","lemon","postcard","peach","picnic","bold","sunset","candy","confetti","boho","spring","summer","autumn",...baptismStyles] as const;
export type Block={templateStyle?:typeof templateStyles[number];visualStyle?:'pop'|'disco'|'lemon'|'postcard'|'peach'|'picnic'|'bold'|'sunset'|'candy'|'confetti';id:string;kind:Kind;title:string;text:string;background:string;color:string;align:'left'|'center'|'right';size:number;padding:number;font:string;hidden?:boolean;layout?:'stack'|'framed'|'split'|'reverse';border?:boolean;radius?:number;letterSpacing?:number;ornament?:'none'|'floral'|'stars'|'line'|'heart';photoMode?:'none'|'inline'|'background';overlay?:number;animation?:'none'|'fade';headingSize?:number;gradient?:string;photos?:string[];onlinePhotos?:OnlinePhoto[];demoPhotos?:DemoMediaKey[];originalDemoPhotos?:DemoMediaKey[];headingFont?:string;photoPosition?:number;galleryColumns?:2|3;venueDetails?:{venue:string;address:string;date:string;time:string}};
export type RsvpQuestion={id:string;label:string;kind:'yesno'|'text';required:boolean};
export type StudioDocument={version:1;presentation?:'editorial';blocks:Block[];progress?:{step:number;completed:number[]};rsvp?:{enabled:boolean;title:string;description:string;maxGuests:number;notes:boolean;questions?:RsvpQuestion[]}};
export const palettes=[['Eleganță atemporală','#fffaf0','#59432e'],['În lumina galeriei','#ffffff','#222222'],['Grădina verde','#e9efe3','#385344'],['Miezul nopții','#18283e','#e9d4a4'],['Poveste de iubire','#f9e8eb','#794456'],['Teracotă','#f5e4d8','#8c4937'],['Șampanie','#f4ead7','#80613e'],['Regal','#55263c','#f5dca8'],['Printre nori albaștri','#eaf2fa','#385575'],['Steluță aurie','#fff4dc','#82602e'],["Iubire în culori","#ffe1eb","#84204b"],["Febra dansului","#e5d9ff","#39236e"],["Sărbătoare cu lămâi","#fff3a6","#34562b"],["Carte poștală","#e5f1ff","#244e80"],["Livadă de piersici","#ffe0cb","#843c29"],["Picnic în grădină","#e5f2ce","#34552c"],["Litere îndrăznețe","#f7f5ef","#202020"],["Apus de altădată","#ffd8a9","#7b3040"],["Inimi dulci","#e8e1ff","#553780"],["Confeti","#d8f5ef","#15584f"],["Boem aurit","#f5ead8","#403023"],["Primăvară albă","#f7f7ee","#304333"],["Vară la mare","#f7f3dd","#24455a"],["Toamnă de chihlimbar","#f9ede0","#542c32"]] as const;
export const labels:Record<Kind,string>={cover:'Copertă',text:'Text personalizat',family:'Familie',countdown:'Numărătoare inversă',location:'Locație',schedule:'Program',photo:'Fotografie',gallery:'Galerie foto',divider:'Separator',rsvp:'Confirmare',faq:'Întrebări frecvente',dresscode:'Dress code',accommodation:'Cazare',closing:'Mesaj final'};
export function block(kind:Kind,id:string,bg='#fffaf0',color='#59432e'):Block{return {id,kind,title:kind==='cover'||kind==='divider'?'':labels[kind],text:'',background:bg,color,align:'center',size:100,padding:40,font:'Georgia'};}
const modernStyles=[{"accent":["#84204b","#fff2a8"],"font":"Montserrat","ornament":"heart","style":"pop"},{"accent":["#39236e","#e5d9ff"],"font":"Arial","ornament":"stars","style":"disco"},{"accent":["#34562b","#fff3a6"],"font":"DM Serif Display","ornament":"line","style":"lemon"},{"accent":["#244e80","#fff7e7"],"font":"Courier New","ornament":"line","style":"postcard"},{"accent":["#843c29","#ffe0cb"],"font":"Montserrat","ornament":"heart","style":"peach"},{"accent":["#34552c","#f9f4d8"],"font":"Georgia","ornament":"floral","style":"picnic"},{"accent":["#202020","#f7f5ef"],"font":"Arial","ornament":"none","style":"bold"},{"accent":["#7b3040","#ffd8a9"],"font":"DM Serif Display","ornament":"line","style":"sunset"},{"accent":["#553780","#ffe6ef"],"font":"Montserrat","ornament":"heart","style":"candy"},{"accent":["#15584f","#fff0ce"],"font":"Trebuchet MS","ornament":"stars","style":"confetti"}] as const;
const editorialWeddingCopy={
 summer:{
  titles:{text:'O zi la malul mării',family:'Cei dragi',location:'Programul zilei',countdown:'Până ne întâlnim la mare',closing:'Ne vedem la apus',rsvp:'Confirmă participarea'},
  messages:{cover:'O zi de vară, cu voi aproape.',text:'Vă invităm să petrecem împreună o zi de vară, cu oameni dragi, muzică și o masă lungă la apus.',closing:'Ne vedem la sărbătoare, sub cerul de vară.',rsvp:'Spune-ne dacă ne vei fi alături.'},
  colors:{dark:'#203c4c',light:'#fcf7e9',accent:'#e7ecd7',ink:'#24455a',white:'#fffaf0'},
  heading:'Georgia',coverFont:'Georgia',
 },
 autumn:{
  titles:{text:'Povestea noastră',family:'Alături de noi',location:'Unde ne întâlnim',countdown:'Până la sărbătoare',closing:'O seară în culorile toamnei',rsvp:'Vei fi alături de noi?'},
  messages:{cover:'Vă invităm să sărbătoriți alături de noi.',text:'Ne-am ales o zi de toamnă și vrem să ne bucurăm de ea împreună cu familia și prietenii noștri.',closing:'Vă așteptăm cu drag la masă și la dans, într-o seară la lumina lumânărilor.',rsvp:'Ne-ar bucura să știm dacă ne poți fi alături.'},
  colors:{dark:'#3e2526',light:'#f9ede0',accent:'#efdbc4',ink:'#542c32',white:'#fff3df'},
  heading:'Cormorant Garamond',coverFont:'Great Vibes',
 },
 spring:{
  titles:{text:'O poveste care prinde culoare',family:'Cei dragi',location:'Programul zilei',countdown:'Până în ziua în care ne spunem da',closing:'O zi de primăvară, împreună',rsvp:'Ne vedem la nuntă?'},
  messages:{
   cover:'Vă invităm să sărbătoriți alături de noi.',
   text:'Ne-am ales o zi printre flori și ne dorim să o petrecem cu oamenii pe care îi iubim. Vă așteptăm cu drag să ne fiți alături.',
   closing:'Abia așteptăm să ne vedem și să strângem amintiri împreună.',
   rsvp:'Spune-ne dacă vei fi alături de noi.',
  },
  colors:{dark:'#25372b',light:'#f7f7ee',accent:'#e2eadb',ink:'#304333',white:'#fdfcf3'},
  heading:'Georgia',coverFont:'Georgia',
 },
 boho:{
  titles:{text:'Povestea noastră',family:'Alături de noi',location:'Unde ne întâlnim',countdown:'Până ne revedem',closing:'Ne vedem la sărbătoare',rsvp:'Confirmă participarea'},
  messages:{
   cover:'O seară de vară pentru povestea noastră.',
   text:'Cele mai frumoase amintiri încep când suntem împreună. Vă invităm să sărbătorim alături de oamenii care ne sunt aproape.',
   closing:'Vă așteptăm la o seară de sărbătoare, cu muzică și conversații până târziu.',
   rsvp:'Ne-ar bucura să știm dacă ne poți fi alături.',
  },
  colors:{dark:'#2d2117',light:'#fbf4e8',accent:'#eadbc1',ink:'#403023',white:'#fff5e1'},
  heading:'Cormorant Garamond',coverFont:'Great Vibes',
 },
};
const editorialSections=['cover','text','family','location','countdown','closing','rsvp'] as const;
type EditorialCopy=Partial<Record<Kind,string>>;
type EditorialModel={
 style:Block['templateStyle'];
 colors:{dark:string;light:string;accent:string;ink:string;white:string};
 coverFont:string;
 heading:string;
 titles:EditorialCopy;
 messages:EditorialCopy;
 lightCover?:boolean;
};

function editorialTemplate(index:number,baptism:boolean,model:EditorialModel):StudioDocument{
 const {dark,light,accent,ink,white}=model.colors;
 return {
  version:1,
  presentation:'editorial',
  rsvp:{
   enabled:true,title:'Confirmă participarea',
   description:baptism?'Spune-ne dacă vii la botez și câte persoane veți fi.':'Spune-ne dacă vei fi alături de noi la nuntă și câte persoane veți fi.',
   maxGuests:20,notes:true,
  },
  blocks:editorialSections.map((kind,position)=>{
   const darkCover=kind==='cover'&&!model.lightCover;
   const photos=defaultMedia(index,kind,baptism);
   return {
    ...block(kind,kind+position,darkCover?dark:kind==='countdown'?accent:light,darkCover?white:ink),
    templateStyle:model.style,font:'Lora',headingFont:kind==='cover'?model.coverFont:model.heading,
    title:model.titles[kind]||'',text:model.messages[kind]||'',
    photoMode:photos.length?'background':'none',demoPhotos:photos,originalDemoPhotos:photos,
    overlay:kind==='closing'?76:kind==='text'?68:0,
    headingSize:kind==='cover'?160:114,padding:kind==='cover'?86:64,layout:'stack',
    ornament:kind==='cover'?(baptism?'stars':'line'):'none',animation:'fade',
   };
  }),
 };
}

const weddingCollections=[
 [bohoModelIndex,'boho'],[springModelIndex,'spring'],[summerModelIndex,'summer'],[autumnModelIndex,'autumn'],
] as const;
const weddingCoverFonts=[
 'Cormorant Garamond','Montserrat','Lora','Playfair Display','Great Vibes',
 'DM Serif Display','Cormorant Garamond','Playfair Display','Lora','DM Serif Display',
] as const;
const baptismCoverFonts=['DynaPuff','Patrick Hand','Bree Serif','Great Vibes','DynaPuff','Bree Serif'] as const;

export function template(index=0,baptism=false):StudioDocument{
 if(baptism){
  const model=baptismModel(index);
  const detail=baptismEditorial(model.id);
  return editorialTemplate(index,true,{
   style:model.id,colors:{dark:model.ink,light:model.paper,accent:model.accent,ink:model.ink,white:'#fffaf0'},
   coverFont:detail?.font||baptismCoverFonts[index]||'Bree Serif',heading:'Cormorant Garamond',lightCover:!!detail,
   titles:{
    text:detail?.intro||'Cu drag, vă invităm',family:'Alături de noi',location:'Unde ne întâlnim',
    countdown:'Până ne vedem la botez',closing:detail?.closing||'Vă așteptăm cu drag!',rsvp:'Ne vedem la botez?',
   },
   messages:{
    cover:detail?.cover||'Vă invităm să sărbătorim botezul alături de noi.',
    text:detail?.message||'Ne bucurăm să vă avem alături la botez și să sărbătorim această zi împreună.',
    rsvp:'Spuneți-ne dacă ne puteți fi alături.',
   },
  });
 }
 const collection=weddingCollections.find(([modelIndex])=>modelIndex===index)?.[1];
 if(collection)return editorialTemplate(index,false,{style:collection,...editorialWeddingCopy[collection]});
 const modern=modernStyles[index-10];
 const [,paper,ink]=palettes[index]||palettes[0];
 // Existing palettes include dark backgrounds, so use a light chapter surface for those models.
 const light=[3,7].includes(index)?'#f9f1e9':paper;
 const chapterInk=[3,7].includes(index)?paper:ink;
 return editorialTemplate(index,false,{
  style:templateStyles[index]||templateStyles[0],
  lightCover:['editorial','champagne','cloud','star','pop','lemon','candy','confetti'].some(style=>style===templateStyles[index]),
  colors:{light,ink:chapterInk,accent:modern?.accent[1]||light,dark:chapterInk,white:'#fffaf0'},
  coverFont:modern?.font||weddingCoverFonts[index]||'Cormorant Garamond',heading:'Cormorant Garamond',
  titles:{text:'Povestea noastră',family:'Alături de noi',location:'Unde ne întâlnim',countdown:'Până la ziua cea mare',closing:'Cu drag',rsvp:'Vei fi alături de noi?'},
  messages:{
   cover:'Împreună începe povestea noastră.',
   text:'Cu mult drag, vă invităm să ne fiți alături în ziua în care începe un nou capitol al poveștii noastre.',
   closing:'Vă așteptăm cu drag să creăm amintiri împreună!',
   rsvp:'Ne-ar bucura să sărbătorim împreună.',
  },
 });
}
export function coverHeadingFont(cover:Block){
 return (cover.templateStyle==='boho'||cover.templateStyle==='autumn')&&cover.headingFont==='Great Vibes'
  ? "'Boho Aurea Script', 'Great Vibes', cursive"
  : cover.headingFont||cover.font;
}
export const studioFonts=['Georgia','Arial','Garamond','Times New Roman','Verdana','Palatino','Trebuchet MS','Courier New','Tahoma','Book Antiqua','Cormorant Garamond','Playfair Display','Great Vibes','Lora','Montserrat','DM Serif Display','DynaPuff','Patrick Hand','Bree Serif'] as const;
const hex=(v:unknown,f:string)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:f;
export function sanitizeStudio(v:unknown):StudioDocument|undefined{if(!v||typeof v!=='object')return;const d=v as StudioDocument;if(d.version!==1||!Array.isArray(d.blocks))return;const ids=new Set<string>();const blocks:Block[]=[];for(const x of d.blocks.slice(0,40)){if(!x||!kinds.includes(x.kind)||typeof x.id!=='string'||ids.has(x.id))continue;ids.add(x.id);blocks.push({...block(x.kind,x.id.slice(0,100)),templateStyle:templateStyles.find(t=>t===x.templateStyle),visualStyle:modernStyles.find(m=>m.style===x.visualStyle)?.style,title:typeof x.title==='string'?x.title.slice(0,200):'',text:typeof x.text==='string'?x.text.slice(0,3000):'',background:hex(x.background,'#fffaf0'),color:hex(x.color,'#59432e'),align:['left','center','right'].includes(x.align)?x.align:'center',size:Number.isFinite(x.size)?Math.max(70,Math.min(180,x.size)):100,padding:Number.isFinite(x.padding)?Math.max(12,Math.min(100,x.padding)):40,font:(studioFonts as readonly string[]).includes(x.font)?x.font:'Georgia',ornament:x.ornament==='floral'||x.ornament==='stars'||x.ornament==='line'||x.ornament==='heart'?x.ornament:'none',photoMode:x.photoMode==='background'||x.photoMode==='none'?x.photoMode:'inline',overlay:Number.isFinite(x.overlay)?Math.max(0,Math.min(100,x.overlay!)):75,animation:x.animation==='fade'?'fade':'none',headingSize:Number.isFinite(x.headingSize)?Math.max(70,Math.min(180,x.headingSize!)):100,gradient:typeof x.gradient==='string'&&/^#[0-9a-f]{6}$/i.test(x.gradient)?x.gradient:undefined,photos:Array.isArray(x.photos)?Array.from(new Set(x.photos.filter(p=>typeof p==='string'&&/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(p)))).slice(0,8):[],onlinePhotos:Array.isArray(x.onlinePhotos)?x.onlinePhotos.map(sanitizeOnlinePhoto).filter((p):p is OnlinePhoto=>!!p).slice(0,8):[],headingFont:typeof x.headingFont==='string'&&(studioFonts as readonly string[]).includes(x.headingFont)?x.headingFont:undefined,photoPosition:Number.isFinite(x.photoPosition)?Math.max(0,Math.min(100,x.photoPosition!)):50,galleryColumns:x.galleryColumns===3?3:2,venueDetails:x.venueDetails&&typeof x.venueDetails==='object'?{venue:typeof x.venueDetails.venue==='string'?x.venueDetails.venue.slice(0,200):'',address:typeof x.venueDetails.address==='string'?x.venueDetails.address.slice(0,400):'',date:typeof x.venueDetails.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.venueDetails.date)?x.venueDetails.date:'',time:typeof x.venueDetails.time==='string'&&/^\d{2}:\d{2}$/.test(x.venueDetails.time)?x.venueDetails.time:''}:undefined,demoPhotos:Array.isArray(x.demoPhotos)?x.demoPhotos.filter(isDemoMedia).slice(0,8):[],originalDemoPhotos:Array.isArray(x.originalDemoPhotos)?x.originalDemoPhotos.filter(isDemoMedia).slice(0,8):[],hidden:x.hidden===true,layout:x.layout==='split'||x.layout==='framed'||x.layout==='reverse'?x.layout:'stack',border:x.border===true,radius:Number.isFinite(x.radius)?Math.max(0,Math.min(40,x.radius!)):0,letterSpacing:Number.isFinite(x.letterSpacing)?Math.max(0,Math.min(5,x.letterSpacing!)):0})}return blocks.length?{version:1,presentation:d.presentation==='editorial'?d.presentation:undefined,blocks,progress:d.progress&&Number.isInteger(d.progress.step)&&d.progress.step>=0&&d.progress.step<=5?{step:d.progress.step,completed:Array.isArray(d.progress.completed)?Array.from(new Set(d.progress.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<=5))):[]}:undefined,rsvp:d.rsvp?{enabled:d.rsvp.enabled!==false,title:typeof d.rsvp.title==='string'?d.rsvp.title.slice(0,120):'',description:typeof d.rsvp.description==='string'?d.rsvp.description.slice(0,500):'',maxGuests:Number.isFinite(d.rsvp.maxGuests)?Math.max(1,Math.min(20,Math.floor(d.rsvp.maxGuests))):20,notes:d.rsvp.notes!==false,questions:Array.isArray(d.rsvp.questions)?d.rsvp.questions.filter(q=>q&&typeof q.id==='string'&&typeof q.label==='string'&&q.label.trim()).slice(0,5).map(q=>({id:q.id.slice(0,80),label:q.label.trim().slice(0,80),kind:q.kind==='yesno'?'yesno':'text',required:q.required===true})):[]}:undefined}:undefined}
