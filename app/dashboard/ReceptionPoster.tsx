'use client';
import {useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import QRCode from 'qrcode';
import {invitationInk} from '../../lib/invitation-contrast';
import {receptionPosterModels,type ReceptionPosterModel} from '../../lib/reception-poster-models';
import type {Wedding} from '../../lib/demo';
import InvitationFonts from '../components/InvitationFonts';
import styles from './reception-poster.module.css';

// Shared by the on-screen artwork and the print window.
const artworkCss=`
 .wedly-reception-art {
  aspect-ratio:210/297; box-sizing:border-box; container-type:inline-size;
  display:flex; flex-direction:column; width:100%; height:100%;
  overflow:hidden; isolation:isolate; position:relative; text-align:center;
  print-color-adjust:exact; -webkit-print-color-adjust:exact;
 }
 .wedly-reception-art *, .wedly-reception-art *::before {box-sizing:border-box}
 .wedly-reception-art::after {
  content:''; position:absolute; inset:2.1%; border:1px solid var(--poster-line); opacity:.65;
  pointer-events:none; z-index:2;
 }
 .wedly-reception-art .poster-cover {
  display:block; width:100%; height:35%; flex:none; object-fit:cover;
 }
 .wedly-reception-art[data-layout=frame] .poster-cover {
  position:absolute; inset:0; height:100%; z-index:-1;
 }
 .wedly-reception-art[data-layout=bottom] .poster-cover {order:2}
 .wedly-reception-art .poster-copy {
  flex:1; min-height:0; display:flex; flex-direction:column; align-items:center;
  justify-content:center; gap:1.9cqw; padding:4cqw 7cqw; overflow-wrap:anywhere;
 }
 .wedly-reception-art[data-layout=frame] .poster-copy {flex:0 1 auto; margin:auto 8%; padding:6cqw 5cqw;}
 .wedly-reception-art .poster-copy :is(h3,p) {margin:0; color:inherit; font-family:inherit; line-height:1.12}
 .wedly-reception-art .poster-ornament {font-size:5cqw; line-height:1}
 .wedly-reception-art .poster-greeting {font:600 4.5cqw/1.12 Georgia,serif;}
 .wedly-reception-art .poster-name {font-size:8.7cqw; font-weight:400;}
 .wedly-reception-art .poster-date {font:400 3.3cqw/1.12 Georgia,serif;}
 .wedly-reception-art .poster-instruction {font:400 3.7cqw/1.12 Georgia,serif;}
 .wedly-reception-art .poster-code {
  display:block; flex:none; width:34cqw; height:34cqw; background:white; object-fit:contain;
 }
 .wedly-reception-art .poster-code-empty {
  display:grid; place-items:center; color:#333; border:1px dashed #9d9185; font:600 3.8cqw/1 sans-serif;
 }
 .wedly-reception-art .poster-event-photo {
  width:12cqw; height:12cqw; flex:none; object-fit:cover; border-radius:50%;
 }
 .wedly-reception-art[data-compact] .poster-copy {gap:1.1cqw;}
 .wedly-reception-art[data-compact] .poster-name {font-size:6.1cqw;}
 .wedly-reception-art[data-compact] .poster-greeting {font-size:3.8cqw;}
 .wedly-reception-art[data-compact] .poster-instruction {font-size:3.1cqw;}
`;

const fontOptions=[
 ['','Fontul modelului'],
 ['Georgia, serif','Elegant'],
 ['Arial, sans-serif','Modern'],
 ['Palatino, Georgia, serif','Romantic'],
];
const paperFormats={A1:[594,841],A2:[420,594],A3:[297,420],A4:[210,297]} as const;
type PaperFormat=keyof typeof paperFormats;

function vectorCode(link:string){
 if(!link)return null;
 const {size,data}=QRCode.create(link,{errorCorrectionLevel:'M'}).modules;
 const quietZone=4;
 const paths:string[]=[];
 for(let row=0;row<size;row++){
  for(let col=0;col<size;col++){
   if(data[row*size+col])paths.push('M'+(col+quietZone)+' '+(row+quietZone)+'h1v1h-1z');
  }
 }
 return {size:size+2*quietZone,path:paths.join('')};
}

const largePrintCss=`
 .wedly-reception-art .poster-cover,
 .wedly-reception-art[data-layout=frame] .poster-cover {
  position:static; z-index:auto; align-self:center;
  height:auto; max-height:22%; object-fit:contain; margin-block-start:5cqw;
 }
 .wedly-reception-art[data-layout=bottom] .poster-cover {margin-block:0 5cqw}
 .wedly-reception-art .poster-copy,
 .wedly-reception-art[data-layout=frame] .poster-copy {
  flex:1; margin:0; padding:5cqw 7cqw; gap:2cqw;
 }
`;

const defaultInstruction='Scanează codul QR și găsește-ți masa.';

type ArtworkProps={
 model:ReceptionPosterModel;heading:string;names:string;date:string;
 instruction:string;qr?:ReturnType<typeof vectorCode>;photo?:string;font?:string;ink?:string;printable?:boolean;
};

function PosterArtwork({model,heading,names,date,instruction,qr,photo,font,ink,printable}:ArtworkProps){
 const color=ink||invitationInk(model.ink,model.paper);
 const style={backgroundColor:model.paper,color,fontFamily:font||model.font||'Georgia, serif','--poster-line':model.line} as CSSProperties;
 return <div className="wedly-reception-art" style={style} data-layout={model.layout}
  data-compact={photo||heading.length>36||names.length>38||instruction.length>90?true:undefined}>
  {model.photo&&<img className="poster-cover" src={model.photo} alt="" loading={printable?'eager':'lazy'}/>}
  <div className="poster-copy" style={model.layout==='frame'?{backgroundColor:model.paper}:undefined}>
   <span className="poster-ornament" aria-hidden="true">{model.ornament}</span>
   <p className="poster-greeting">{heading}</p>
   <h3 className="poster-name">{names}</h3>
   {date&&<p className="poster-date">{date}</p>}
   {photo&&<img className="poster-event-photo" src={photo} alt="Fotografie eveniment"/>}
   {qr?<svg className="poster-code" viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label="Cod QR recepție" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <rect width={qr.size} height={qr.size} fill="#ffffff"/>
    <path d={qr.path} fill="#000000"/>
   </svg>:<span className="poster-code poster-code-empty">Cod QR</span>}
   <p className="poster-instruction">{instruction}</p>
  </div>
 </div>;
}

function Easel({children}:{children:ReactNode}){
 return <div className={styles.easel} style={{backgroundImage:"url('/reception/easel-preview.webp')"}}><div className={styles.board}>{children}</div></div>;
}

export default function ReceptionPoster({link,wedding,onSelectModel}:{link:string;wedding:Wedding;onSelectModel?:(id:string)=>void}){
 const baptism=wedding.eventType==='baptism';
 const models=receptionPosterModels(baptism);
 const coverStyle=(wedding.invitationDesign?.studio||wedding.invitationDesign?.studioDraft)?.blocks.find(block=>block.kind==='cover')?.templateStyle;
 const title=baptism?(wedding.childName||'Botez'):[wedding.first,wedding.second].filter(Boolean).join(' & ')||'Numele mirilor';
 const dateValue=new Date(wedding.date+'T12:00:00');
 const date=Number.isNaN(dateValue.getTime())?'':dateValue.toLocaleDateString('ro-RO',{day:'numeric',month:'long',year:'numeric'});
 const [localModel,setLocalModel]=useState('');
 const model=models.find(item=>item.id===(localModel||wedding.receptionPosterModel))
  ||models.find(item=>item.style&&item.style===coverStyle)||models[0];
 const [heading,setHeading]=useState('Bine ați venit!');
 const [names,setNames]=useState(title);
 const [instruction,setInstruction]=useState(defaultInstruction);
 const [font,setFont]=useState('');
 const [size,setSize]=useState<PaperFormat>('A4');
 const qr=useMemo(()=>vectorCode(link),[link]);
 const [ink,setInk]=useState('');
 const [photo,setPhoto]=useState('');
 const [printError,setPrintError]=useState('');
 const artRef=useRef<HTMLDivElement>(null);

 function choose(id:string){
  setLocalModel(id);
  setInk('');
  onSelectModel?.(id);
 }

 async function print(){
  const artwork=artRef.current?.firstElementChild;
  if(!artwork||!qr)return;
  setPrintError('');
  const popup=window.open('','_blank');
  if(!popup){setPrintError('Permite ferestrele pop-up pentru imprimare.');return;}
  const doc=popup.document;
  doc.title='Afiș recepție WEDLY';
  doc.documentElement.lang='ro';
  const css=doc.createElement('style');
  const [width,height]=paperFormats[size];
  const large=size==='A1'||size==='A2';
  css.textContent=`@page{size:${width}mm ${height}mm;margin:0}html,body{margin:0;width:${width}mm;height:${height}mm;overflow:hidden}`+
   artworkCss+(large?largePrintCss:'');
  doc.head.append(css);
  document.querySelectorAll('link[id^="wedly-invitation-font-"],link[href*="boho"]').forEach(link=>doc.head.append(doc.importNode(link,true)));
  const clone=doc.importNode(artwork,true);
  const sources=artwork.querySelectorAll('img');
  const images=Array.from(clone.querySelectorAll('img'));
  images.forEach((img,index)=>{
   const source=sources[index];
   img.src=source.currentSrc||source.src;
   img.loading='eager';
  });
  doc.body.append(clone);
  try{
   await Promise.all(images.map(img=>img.decode()));
   if(large){
    // Keep raster photos at a minimum effective density of 150 pixels per inch.
    for(const img of images){
     const printWidth=img.naturalWidth*25.4/150;
     const printHeight=img.naturalHeight*25.4/150;
     img.style.maxWidth=printWidth+'mm';
     img.style.maxHeight=(img.classList.contains('poster-cover')?Math.min(printHeight,height*.22):printHeight)+'mm';
    }
   }
   await doc.fonts.ready;
   popup.focus();
   popup.print();
  }catch{
   popup.close();
   setPrintError('Afișul nu s-a încărcat complet. Încearcă din nou.');
  }
 }

 return <div className="reception-poster-editor">
  <style>{artworkCss}</style>
  <InvitationFonts names={models.map(item=>item.font?.includes('Great Vibes')?'Great Vibes':item.font||'')}/>
  <h3>Modele de afiș</h3>
  <div className={styles.catalog} role="group" aria-label="Alege modelul de afiș">
   {models.map(item=><div key={item.id} className={styles.model} data-selected={model.id===item.id}>
    <div aria-hidden="true"><Easel><PosterArtwork model={item} heading="Bine ați venit!"
     names={baptism?'Botezul lui Luca':'Irina & Matei'} date="19 iunie 2027" instruction="Scanează și găsește-ți masa."/></Easel></div>
    <button type="button" className={styles.modelName} aria-pressed={model.id===item.id} onClick={()=>choose(item.id)}>{item.name}</button>
   </div>)}
  </div>
  <div className={styles.editor}>
   <figure className={styles.preview}>
    <Easel><div className={styles.printable} ref={artRef}><PosterArtwork model={model} heading={heading} names={names} date={date}
     instruction={instruction} qr={qr} photo={photo} font={font} ink={ink} printable/></div></Easel>
    <figcaption>Previzualizare pe șevalet · {model.name}</figcaption>
   </figure>
   <div className="poster-fields">
    <label>Format afiș<select value={size} onChange={e=>setSize(e.target.value as PaperFormat)}>
     {(Object.keys(paperFormats) as PaperFormat[]).map(format=>{
      const [width,height]=paperFormats[format];
      return <option key={format} value={format}>{format} · {width} × {height} mm</option>;
     })}
    </select></label>
    {(size==='A1'||size==='A2')&&<p className="hint">În PDF, fotografiile sunt încadrate la o dimensiune potrivită rezoluției lor. Textul și codul QR rămân scalabile.</p>}
    <label>Titlu<input maxLength={80} value={heading} onChange={e=>setHeading(e.target.value)}/></label>
    <label>Nume<input maxLength={100} value={names} onChange={e=>setNames(e.target.value)}/></label>
    <label>Instrucțiuni<textarea maxLength={180} value={instruction} onChange={e=>setInstruction(e.target.value)}/></label>
    <label>Font<select value={font} onChange={e=>setFont(e.target.value)}>{fontOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
    <label>Culoare text<input type="color" value={ink||invitationInk(model.ink,model.paper)} onChange={e=>setInk(e.target.value)}/></label>
    <label>Fotografie opțională<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
     const file=e.target.files?.[0];if(!file)return;
     if(file.size>5000000){alert('Imaginea trebuie să aibă maximum 5 MB.');return;}
     const reader=new FileReader();reader.onload=()=>setPhoto(String(reader.result));reader.readAsDataURL(file);
    }}/></label>
    {photo&&<button type="button" className="button secondary" onClick={()=>setPhoto('')}>Elimină fotografia</button>}
   </div>
  </div>
  <div><button type="button" className="button" disabled={!qr} onClick={()=>void print()}>Printează / Salvează PDF {size}</button></div>
  {printError&&<p role="alert">{printError}</p>}
  <p className="hint">{onSelectModel?'Modelul ales se salvează în eveniment. ':''}Salvează PDF-ul pentru a păstra textele, fotografia și celelalte personalizări.</p>
 </div>;
}
