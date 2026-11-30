export const bohoModelIndex=20;
export const springModelIndex=21;
export const summerModelIndex=22;
export const autumnModelIndex=23;
const seasonalMedia={
 'summer-arch':'Arcadă de vară la mare','summer-rings':'Verighete și flori de lămâi','summer-civil':'Cununie civilă pe terasa de la mare','summer-church':'Capelă mediteraneană','summer-dinner':'Petrecere pe malul mării','summer-closing':'Apus la malul mării',
 'autumn-arch':'Arcadă în culorile toamnei','autumn-rings':'Verighete cu frunze arămii','autumn-civil':'Cununie civilă sub arțari','autumn-church':'Capelă la lumina lumânărilor','autumn-dinner':'Petrecere în oranjerie','autumn-closing':'Lumină prin frunzele de toamnă',
} as const;
const isSeasonalMedia=(key:string)=>Object.prototype.hasOwnProperty.call(seasonalMedia,key);
const springMedia={ 'spring-arch':'Arcadă cu margarete', 'spring-rings':'Verighete și petale', 'spring-civil':'Cununie civilă în livadă', 'spring-church':'Capelă cu flori albe', 'spring-dinner':'Petrecere în grădină', 'spring-meadow':'Poiană cu margarete' } as const;
const isSpringMedia=(key:string)=>Object.prototype.hasOwnProperty.call(springMedia,key);
const bohoMedia={ 'boho-aurea-arch':'Arcadă la apus', 'boho-aurea-rings':'Verighete pe in', 'boho-aurea-dinner':'Masă festivă la lumina lumânărilor', 'boho-aurea-civil':'Cununie civilă pe terasa de piatră', 'boho-aurea-church':'Cununie religioasă în capelă' } as const;
const isBohoMedia=(key:string)=>Object.prototype.hasOwnProperty.call(bohoMedia,key);
import {baptismEditorial,baptismModel,baptismModels,baptismStyles,baptismStoryPhoto} from './baptism-models';
import manualPhotos from './manual-invitation-photos.json';
const manual=manualPhotos as Record<string,{label:string;category:string;url:string}>;
import importedPhotos from './imported-invitation-photos.json';
const imported=importedPhotos as Record<string,{label:string;category:string;source:string;license:string;hash:string}>;
const baseDemoMedia={"timeless":"Flori","editorial":"Mătase","botanical":"Frunze","midnight":"Stele","romance":"Petale","terracotta":"Arcadă","champagne":"Auriu","royal":"Ornament","cloud":"Nori","star":"Lună","venue":"Grădină","bouquet":"Buchet","baby":"Pastel","baby2":"Steluțe","ringsrose":"Verighete și trandafiri","ringsbox":"Verighete și panglici","whitebouquet":"Buchet alb","tableflowers":"Decor de masă","candledecor":"Flori și lumânări","goldrings":"Verighete aurii","ornament0_0":"Filigran · Ivory","ornament0_1":"Arcadă · Ivory","ornament0_2":"Constelație · Ivory","ornament0_3":"Frunze · Ivory","ornament0_4":"Petale · Ivory","ornament0_5":"Valuri · Ivory","ornament0_6":"Romburi · Ivory","ornament0_7":"Cercuri · Ivory","ornament0_8":"Ramuri · Ivory","ornament0_9":"Confetti · Ivory","ornament1_0":"Filigran · Rose","ornament1_1":"Arcadă · Rose","ornament1_2":"Constelație · Rose","ornament1_3":"Frunze · Rose","ornament1_4":"Petale · Rose","ornament1_5":"Valuri · Rose","ornament1_6":"Romburi · Rose","ornament1_7":"Cercuri · Rose","ornament1_8":"Ramuri · Rose","ornament1_9":"Confetti · Rose","ornament2_0":"Filigran · Sage","ornament2_1":"Arcadă · Sage","ornament2_2":"Constelație · Sage","ornament2_3":"Frunze · Sage","ornament2_4":"Petale · Sage","ornament2_5":"Valuri · Sage","ornament2_6":"Romburi · Sage","ornament2_7":"Cercuri · Sage","ornament2_8":"Ramuri · Sage","ornament2_9":"Confetti · Sage","ornament3_0":"Filigran · Gold","ornament3_1":"Arcadă · Gold","ornament3_2":"Constelație · Gold","ornament3_3":"Frunze · Gold","ornament3_4":"Petale · Gold","ornament3_5":"Valuri · Gold","ornament3_6":"Romburi · Gold","ornament3_7":"Cercuri · Gold","ornament3_8":"Ramuri · Gold","ornament3_9":"Confetti · Gold","ornament4_0":"Filigran · Lavender","ornament4_1":"Arcadă · Lavender","ornament4_2":"Constelație · Lavender","ornament4_3":"Frunze · Lavender","ornament4_4":"Petale · Lavender","ornament4_5":"Valuri · Lavender","ornament4_6":"Romburi · Lavender","ornament4_7":"Cercuri · Lavender","ornament4_8":"Ramuri · Lavender","ornament4_9":"Confetti · Lavender","ornament5_0":"Filigran · Sky","ornament5_1":"Arcadă · Sky","ornament5_2":"Constelație · Sky","ornament5_3":"Frunze · Sky","ornament5_4":"Petale · Sky","ornament5_5":"Valuri · Sky","ornament5_6":"Romburi · Sky","ornament5_7":"Cercuri · Sky","ornament5_8":"Ramuri · Sky","ornament5_9":"Confetti · Sky","ornament6_0":"Filigran · Pearl","ornament6_1":"Arcadă · Pearl","ornament6_2":"Constelație · Pearl","ornament6_3":"Frunze · Pearl","ornament6_4":"Petale · Pearl","ornament6_5":"Valuri · Pearl","ornament6_6":"Romburi · Pearl","ornament6_7":"Cercuri · Pearl","ornament6_8":"Ramuri · Pearl","ornament6_9":"Confetti · Pearl","ornament7_0":"Filigran · Peach","ornament7_1":"Arcadă · Peach","ornament7_2":"Constelație · Peach","ornament7_3":"Frunze · Peach","ornament7_4":"Petale · Peach","ornament7_5":"Valuri · Peach","ornament7_6":"Romburi · Peach","ornament7_7":"Cercuri · Peach","ornament7_8":"Ramuri · Peach","ornament7_9":"Confetti · Peach"} as const;
const baptismChapterMedia:Record<string,string>=Object.fromEntries(
 baptismModels.flatMap(model=>
  [['detail','Detaliu'],['church','Ceremonie'],['dinner','Petrecere']].map(([key,label])=>[model.id+'-'+key,model.name+' · '+label])
 )
);
const isBaptismChapterMedia=(key:string)=>Object.prototype.hasOwnProperty.call(baptismChapterMedia,key);
const weddingCovers:Record<string,string>={
 'classic-cover':'Eleganță atemporală · Trandafiri ivoire și argint',
 'editorial-cover':'În lumina galeriei · Cale albe în lumina galeriei',
 'cinema-cover':'Miezul nopții · Arcadă la lumina lumânărilor',
 'terracotta-cover':'Teracotă · Arcade de lut și ramuri de măslin',
 'champagne-cover':'Șampanie · Reflexii aurii și trandafiri ivoire',
 'royal-cover':'Regal · Catifea vișinie și oglinzi aurite',
 'cloud-cover':'Printre nori albaștri · Hortensii în nuanțe de cer',
 'star-cover':'Steluță aurie · Stele aurii pe satin',
 'pop-cover':'Iubire în culori · Flori și panglici în roz și roșu',
 'postcard-cover':'Carte poștală · Terasă pe coasta Italiei',
 'lemon-cover':'Sărbătoare cu lămâi · Livadă de lămâi',
 'picnic-cover':'Picnic în grădină · Flori de câmp și carouri verzi',
 'bold-cover':'Litere îndrăznețe · Umbre grafice și flori albe',
 'sunset-cover':'Apus de altădată · Apus ambrat și sticlă colorată',
 'candy-cover':'Inimi dulci · Inimi translucide și bujori',
 'romantic-cover':'Poveste de iubire · Trandafiri la răsărit',
 'disco-cover':'Febra dansului · Reflexii de ring',
 'peach-cover':'Livadă de piersici · Lumină de livadă',
 'confetti-cover':'Confeti · Sărbătoare în culori',
};
const isWeddingCover=(key:string)=>Object.prototype.hasOwnProperty.call(weddingCovers,key);
const weddingChapterLabels={
 detail:'Verighete și detalii',
 civil:'Cununie civilă',
 church:'Cununie religioasă',
 dinner:'Petrecere',
 closing:'Încheiere',
} as const;
const weddingChapterMedia:Record<string,string>=Object.fromEntries(
 Object.entries(weddingCovers).flatMap(([cover,label])=>
  Object.entries(weddingChapterLabels).map(([scene,title])=>[
   cover.replace(/-cover$/,'-'+scene),label.split(' · ')[0]+' · '+title,
  ])
 )
);
const isWeddingChapter=(key:string)=>Object.prototype.hasOwnProperty.call(weddingChapterMedia,key);
export const demoMedia:Record<string,string>={...weddingCovers,...weddingChapterMedia,...baptismChapterMedia,...baseDemoMedia,...bohoMedia,...springMedia,...seasonalMedia,[baptismStoryPhoto.id]:baptismStoryPhoto.name,...Object.fromEntries(baptismModels.map(model=>[model.id,model.name])),...Object.fromEntries(Object.entries(imported).filter(([k])=>k.startsWith('pexels')).map(([k,v])=>[k,v.label])),...Object.fromEntries(Object.entries(manual).map(([k,v])=>[k,v.label]))};
export type DemoMediaKey=string;
export function isDemoMedia(v:unknown):v is DemoMediaKey{return typeof v==='string'&&(Object.prototype.hasOwnProperty.call(demoMedia,v)||Object.prototype.hasOwnProperty.call(imported,v))}
export function demoUrl(key:DemoMediaKey){if(isWeddingChapter(key))return '/invitation-photos/wedding-chapters/'+key+'.webp';if(isWeddingCover(key))return '/invitation-photos/wedding-covers/'+key+'.webp';if(isSeasonalMedia(key))return '/invitation-photos/'+key.split('-')[0]+'/'+key+'.webp';if(isSpringMedia(key))return '/invitation-photos/spring/'+key+'.webp';if(isBohoMedia(key))return '/invitation-photos/boho/'+key+'.webp';if(isBaptismChapterMedia(key)||key===baptismStoryPhoto.id||baptismStyles.some(id=>id===key))return '/invitation-photos/baptism/'+key+'.webp?v=cinema';if(manual[key])return manual[key].url;return isStockPhoto(key)?'/invitation-photos/'+key+'.webp':'/invitation-backgrounds/'+key+'.svg'}
const weddingMobileCovers=['editorial','champagne','royal','star','pop','bold','sunset','candy'];
export function coverPhotoSources(photo:string|undefined){
 if(!photo)return {};
 const weddingCover=weddingMobileCovers.find(style=>photo===demoUrl(style+'-cover'));
 if(weddingCover)return {desktop:photo,phone:'/invitation-photos/wedding-covers/'+weddingCover+'-cover-mobile.webp'};
 const mobileModel=baptismModels.find(model=>baptismEditorial(model.id)&&photo===demoUrl(model.id));
 const wideCollection=['summer','autumn','spring','boho'].find(collection=>photo===demoUrl((collection==='boho'?'boho-aurea':collection)+'-arch'));
 if(wideCollection){
  const filename=wideCollection==='boho'?'boho-aurea':wideCollection;
  return {desktop:'/invitation-photos/'+wideCollection+'/'+filename+'-arch-wide.webp',phone:photo};
 }
 return {desktop:photo,phone:mobileModel?'/invitation-photos/baptism/'+mobileModel.id+'-mobile.webp':photo};
}
const collectionStyles=["classic","editorial","botanical","cinema","romantic","terracotta","champagne","royal","cloud","star","pop","disco","lemon","postcard","peach","picnic","bold","sunset","candy","confetti"] as const;
const photoCollections:readonly (readonly string[])[]=[["ringsrose","whitebouquet","goldrings","candledecor","tableflowers"],["ringsbox","whitebouquet","goldrings","candledecor","tableflowers"],["commons140220001","commons47209892","ringsbox","whitebouquet","commons133464318"],["commons194847431","candledecor","goldrings","commons33147043","tableflowers"],["ringsrose","commons14883526","ringsbox","whitebouquet","tableflowers"],["commons34113187","candledecor","goldrings","commons21988696","commons59810286"],["ringsbox","whitebouquet","goldrings","candledecor","tableflowers"],["candledecor","whitebouquet","ringsbox","commons24916243","tableflowers"],["commons58376597","whitebouquet","ringsrose","whitebouquet","tableflowers"],["commons90762907","commons194847431","goldrings","candledecor","tableflowers"],["commons30878341","ringsrose","ringsbox","whitebouquet","tableflowers"],["commons191420707","candledecor","goldrings","commons33147043","tableflowers"],["commons140043276","whitebouquet","goldrings","whitebouquet","commons156866429"],["commons140525957","ringsbox","goldrings","whitebouquet","commons133464318"],["commons18809105","ringsrose","ringsbox","whitebouquet","tableflowers"],["commons140525958","commons47209892","goldrings","whitebouquet","commons59810286"],["goldrings","ringsbox","goldrings","candledecor","tableflowers"],["commons164933788","commons32176387","ringsbox","candledecor","commons156866429"],["commons16195125","ringsrose","goldrings","whitebouquet","tableflowers"],["commons84650412","whitebouquet","ringsbox","candledecor","tableflowers"]];
const baptismCollections=[['commons95074290','commons164276568','whitebouquet','candledecor','tableflowers'],['commons82128602','commons95074290','whitebouquet','candledecor','tableflowers'],['commons3203004','commons158204046','whitebouquet','candledecor','tableflowers']];
const receptionIds=[20091883,10970559,29040927,35985200,16933504,37958120,4887772,34615484,4887772,10970559,16933504,16120224,20091883,29040927,16933504,29040927,10970559,37958120,16933504,20091883];
const coverIds=[34100236,34341297,30655484,4802269,32541829,9816195,34100236,34241947,9931822,30655484,931155,4802269,6392886,34341297,9931822,30655484,34100236,9816195,32541829,931155];
const storyIds=[30655484,34100236,34341297,34241947,9931822,6392886,32541829,34100236,32541829,34100236,9931822,34241947,931155,30655484,32541829,931155,34341297,6392886,9931822,6392886];
function collection(index:number,baptism:boolean){const p=baptism?baptismCollections[Math.max(0,index)%baptismCollections.length]:photoCollections[index]||photoCollections[0];const reception='pexels'+receptionIds[baptism?6:index];const cover='pexels'+coverIds[index],story='pexels'+storyIds[index];return [!baptism&&imported[cover]?cover:p[0],!baptism&&imported[story]?story:p[1],p[2],p[3],imported[reception]?reception:p[4]]}
export function defaultMedia(index:number,kind:string,baptism:boolean):DemoMediaKey[]{
 if(baptism){
  const {id}=baptismModel(index);
  return kind==='cover'?[id]:kind==='text'?[id+'-detail']:kind==='closing'?[id+'-dinner']:[];
 }
 if(index===summerModelIndex||index===autumnModelIndex){
  const season=index===summerModelIndex?'summer':'autumn';
  return kind==='cover'?[season+'-arch']:kind==='text'?[season+'-rings']:kind==='closing'?[season+'-closing']:[];
 }
 if(index===springModelIndex)return kind==='cover'?['spring-arch']:kind==='text'?['spring-rings']:kind==='closing'?['spring-meadow']:[];
 if(index===bohoModelIndex)return kind==='cover'?['boho-aurea-arch']:kind==='text'?['boho-aurea-rings']:kind==='closing'?['boho-aurea-dinner']:[];

 const style=collectionStyles[index];
 const cover=style+'-cover';
 if(isWeddingCover(cover)){
  switch(kind){
   case 'cover':return [cover];
   case 'text':return [style+'-detail'];
   case 'closing':return [style+'-closing'];
   case 'location':return [style+'-dinner'];
   case 'gallery':return [cover,style+'-detail',style+'-dinner'];
   default:return [];
  }
 }
 const photos=collection(index,false);
 if(kind==='cover')return [photos[0]];
 if(kind==='text')return [photos[1]];
 if(kind==='location'||kind==='closing')return [photos[4]];
 if(kind==='gallery')return Array.from(new Set([photos[0],photos[1],photos[4]]));
 return [];
}
export function venueMedia(style:string|undefined,key:'civil'|'church'|'restaurant',baptism:boolean):DemoMediaKey[]{if(baptismStyles.some(id=>id===style))return key==='civil'?[]:[style+'-'+(key==='restaurant'?'dinner':'church')];if(style==='summer'||style==='autumn')return [style+'-'+(key==='restaurant'?'dinner':key)];if(style==='spring')return [key==='civil'?'spring-civil':key==='church'?'spring-church':'spring-dinner'];if(style==='boho')return [key==='civil'?'boho-aurea-civil':key==='church'?'boho-aurea-church':'boho-aurea-dinner'];if(!baptism&&isWeddingCover(style+'-cover'))return [style+'-'+(key==='restaurant'?'dinner':key)];const p=collection(collectionStyles.findIndex(s=>s===style),baptism);const index=collectionStyles.findIndex(s=>s===style);const churches=[37458574,16929058,8674225,14505984,17492042,34360453,15125475,8335103,37458574,8146869,8674225,14505984,37458574,8146869,17492042,8674225,16929058,34360453,17492042,34615201];const church='pexels'+churches[baptism?0:Math.max(0,index)];const civil='pexels'+[33136449,35538634,35629338,35629351,37710444,37710444,33136449,32799679,33136448,35538634,31217382,35629351,31217382,32799679,37710444,14703685,35538634,37710444,11433914,33136448][Math.max(0,index)];return [key==='church'&&imported[church]?church:key==='civil'&&imported[civil]?civil:p[key==='civil'?2:key==='church'?3:4]]}

export const mediaCategories=['Toate','Floral','Elegant','Natură','Botez','Celestial','Nuntă','Minimalist'] as const;
const baseMediaCategory:Record<string,typeof mediaCategories[number]>={timeless:'Floral',editorial:'Elegant',botanical:'Natură',midnight:'Celestial',romance:'Floral',terracotta:'Elegant',champagne:'Elegant',royal:'Elegant',cloud:'Botez',star:'Celestial',venue:'Natură',bouquet:'Floral',baby:'Botez',baby2:'Botez',ringsrose:'Floral',ringsbox:'Elegant',whitebouquet:'Floral',tableflowers:'Elegant',candledecor:'Elegant',goldrings:'Elegant',"ornament0_0":"Elegant","ornament0_1":"Elegant","ornament0_2":"Celestial","ornament0_3":"Natură","ornament0_4":"Floral","ornament0_5":"Elegant","ornament0_6":"Elegant","ornament0_7":"Elegant","ornament0_8":"Natură","ornament0_9":"Botez","ornament1_0":"Elegant","ornament1_1":"Elegant","ornament1_2":"Celestial","ornament1_3":"Natură","ornament1_4":"Floral","ornament1_5":"Elegant","ornament1_6":"Elegant","ornament1_7":"Elegant","ornament1_8":"Natură","ornament1_9":"Botez","ornament2_0":"Elegant","ornament2_1":"Elegant","ornament2_2":"Celestial","ornament2_3":"Natură","ornament2_4":"Floral","ornament2_5":"Elegant","ornament2_6":"Elegant","ornament2_7":"Elegant","ornament2_8":"Natură","ornament2_9":"Botez","ornament3_0":"Elegant","ornament3_1":"Elegant","ornament3_2":"Celestial","ornament3_3":"Natură","ornament3_4":"Floral","ornament3_5":"Elegant","ornament3_6":"Elegant","ornament3_7":"Elegant","ornament3_8":"Natură","ornament3_9":"Botez","ornament4_0":"Elegant","ornament4_1":"Elegant","ornament4_2":"Celestial","ornament4_3":"Natură","ornament4_4":"Floral","ornament4_5":"Elegant","ornament4_6":"Elegant","ornament4_7":"Elegant","ornament4_8":"Natură","ornament4_9":"Botez","ornament5_0":"Elegant","ornament5_1":"Elegant","ornament5_2":"Celestial","ornament5_3":"Natură","ornament5_4":"Floral","ornament5_5":"Elegant","ornament5_6":"Elegant","ornament5_7":"Elegant","ornament5_8":"Natură","ornament5_9":"Botez","ornament6_0":"Elegant","ornament6_1":"Elegant","ornament6_2":"Celestial","ornament6_3":"Natură","ornament6_4":"Floral","ornament6_5":"Elegant","ornament6_6":"Elegant","ornament6_7":"Elegant","ornament6_8":"Natură","ornament6_9":"Botez","ornament7_0":"Elegant","ornament7_1":"Elegant","ornament7_2":"Celestial","ornament7_3":"Natură","ornament7_4":"Floral","ornament7_5":"Elegant","ornament7_6":"Elegant","ornament7_7":"Elegant","ornament7_8":"Natură","ornament7_9":"Botez"};

export const mediaCategory:Record<string,typeof mediaCategories[number]>={...baseMediaCategory,...Object.fromEntries(Object.keys({...weddingCovers,...weddingChapterMedia}).map(key=>[key,'Nuntă' as const])),...Object.fromEntries(Object.keys(baptismChapterMedia).map(key=>[key,'Botez' as const])),...Object.fromEntries(Object.keys(seasonalMedia).map(key=>[key,'Natură' as const])),...Object.fromEntries(Object.keys(springMedia).map(key=>[key,'Floral' as const])),...Object.fromEntries(Object.keys(bohoMedia).map(key=>[key,'Elegant' as const])),[baptismStoryPhoto.id]:'Botez',...Object.fromEntries(baptismModels.map(model=>[model.id,'Botez' as const])),...Object.fromEntries(Object.entries(imported).filter(([k])=>k.startsWith('pexels')).map(([k,v])=>[k,v.category as typeof mediaCategories[number]])),...Object.fromEntries(Object.entries(manual).map(([k,v])=>[k,v.category as typeof mediaCategories[number]]))};
export const photoIds={"ringsrose":33741754,"ringsbox":32147285,"whitebouquet":36413331,"tableflowers":24023466,"candledecor":16120245,"goldrings":4180047} as const;
export function isStockPhoto(key:DemoMediaKey){return isWeddingChapter(key)||isWeddingCover(key)||isSeasonalMedia(key)||isSpringMedia(key)||isBohoMedia(key)||isBaptismChapterMedia(key)||key===baptismStoryPhoto.id||baptismStyles.some(id=>id===key)||Object.prototype.hasOwnProperty.call(photoIds,key)||Object.prototype.hasOwnProperty.call(imported,key)||Object.prototype.hasOwnProperty.call(manual,key)}
