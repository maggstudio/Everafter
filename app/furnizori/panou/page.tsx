'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {supabase} from '../../../lib/supabase';
import {BriefcaseBusiness,ImagePlus,Store} from 'lucide-react';
import GooglePlacePanel from './GooglePlacePanel';
import styles from './vendor-portal.module.css';
import {vendorMediaBucket,vendorMediaUrls} from '../../../lib/vendor-media';
import {offerTypes,vendorCategories,type VendorOffer,type VendorProfile,type VendorTestimonial} from '../../../lib/vendor-directory';
import LegalGate from '../../components/LegalGate';
import SmartHomeLogo from '../../components/SmartHomeLogo';

const previewProfile:VendorProfile={
 id:'preview',business_name:'Studio Aurora',category:'Foto / Video',city:'Craiova',
 description:'Fotografie și film pentru nunți și botezuri.',contact_email:'contact@example.com',
 contact_phone:'',website:'',published:false,
 offers:[{title:'Fotografie de eveniment',details:'Pregătiri, ceremonie și petrecere.',price:'De la 1.500 lei'}],
};
const emptyOffer:VendorOffer={title:'',details:'',price:'',kind:'package',code:''};
export default function VendorPortal(){
 const [tab,setTab]=useState<'profile'|'offers'>('profile');
 const [urls,setUrls]=useState<Record<string,string>>({});
 const previewUrls=useRef<string[]>([]);
 const [uploading,setUploading]=useState(false);
 const [preview,setPreview]=useState(false);
 const [profile,setProfile]=useState<VendorProfile|null>(null);
 const [busy,setBusy]=useState(false);
 const [feedback,setFeedback]=useState('');
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  async function load(){
   try{
    if(!supabase)throw Error();
    const {data:{user}}=await supabase.auth.getUser();
    if(!active)return;
    if(!user){location.replace('/login');return;}
    const previewMode=new URLSearchParams(location.search).get('preview')==='admin';
    if(previewMode){
     const {data:admin,error}=await supabase.rpc('wedly_platform_admin');
     if(error)throw error;
     if(!active)return;
     if(admin!==true){setError('Previzualizarea este disponibilă administratorului WEDLY.');return;}
     setPreview(true);setProfile(previewProfile);return;
    }
    const {data:allowed,error:accessError}=await supabase.rpc('wedly_vendor_portal_status');
    if(accessError)throw accessError;
    if(!active)return;
    if(allowed!==true){location.replace('/events');return;}
    const {data,error}=await supabase.rpc('wedly_my_vendor_profile');
    if(error||!data)throw Error();
    if(active)setProfile(data as VendorProfile);
   }catch{if(active)setError('Panoul furnizorului nu a putut fi încărcat.');}
  }
  void load();
  return()=>{active=false;};
 },[]);
 const mediaKey=[profile?.logo,...(profile?.photos||[])].filter(Boolean).join('|');
 useEffect(()=>{
  if(!mediaKey||preview)return;
  let active=true;
  void vendorMediaUrls(mediaKey.split('|')).then(data=>{if(active)setUrls(data);}).catch(()=>{});
  return()=>{active=false;};
 },[mediaKey,preview]);
 useEffect(()=>()=>{previewUrls.current.forEach(url=>URL.revokeObjectURL(url));},[]);

 async function upload(files:FileList|null,kind:'logo'|'photos'){
  if(!profile||!files||uploading)return;
  const items=Array.from(files).slice(0,kind==='logo'?1:Math.max(0,8-(profile.photos?.length??0)));
  const extensions:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  if(!items.length)return;
  if(items.some(file=>!extensions[file.type]||file.size<1||file.size>5*1024*1024)){
   setFeedback('Alege imagini JPG, PNG sau WebP de maximum 5 MB.');return;
  }
  setUploading(true);setFeedback('');
  try{
   for(const file of items){
    let path=profile.id+'/'+crypto.randomUUID()+'.'+extensions[file.type];
    if(preview){
     path=URL.createObjectURL(file);previewUrls.current.push(path);
     setUrls(old=>({...old,[path]:path}));
    }else{
     if(!supabase)throw Error();
     const {error}=await supabase.storage.from(vendorMediaBucket).upload(path,file,{contentType:file.type});
     if(error)throw error;
    }
    setProfile(current=>current?kind==='logo'?{...current,logo:path}:{...current,photos:[...(current.photos||[]),path]}:current);
   }
   setFeedback('Imaginile sunt pregătite. Salvează profilul pentru a aplica modificările.');
  }catch{setFeedback('Încărcarea nu a reușit. Verifică imaginile și încearcă din nou.');}
  finally{setUploading(false);}
 }

 function editTestimonial(index:number,key:keyof VendorTestimonial,value:string){
  setProfile(current=>current?{...current,testimonials:(current.testimonials||[]).map((review,i)=>i===index?{...review,[key]:value}:review)}:current);
 }
 function field<K extends keyof VendorProfile>(key:K,value:VendorProfile[K]){
  setProfile(current=>current?{...current,[key]:value}:current);
 }
 function editOffer(index:number,key:keyof VendorOffer,value:string){
  setProfile(current=>current?{...current,offers:current.offers.map((offer,i)=>i===index?{...offer,[key]:value}:offer)}:current);
 }
 async function save(event:React.FormEvent){
  event.preventDefault();
  if(!supabase||!profile||busy||uploading)return;
  if(preview){setFeedback('Datele de exemplu rămân în această fereastră.');return;}
  if(!profile.photos){setFeedback('Salvarea noului profil devine disponibilă după actualizarea directorului.');return;}
  if(profile.business_name.trim().length<2||profile.city.trim().length<2){setTab('profile');setFeedback('Completează numele afacerii și localitatea, apoi salvează.');return;}
  setBusy(true);setFeedback('');
  try{
   const {offers,...fields}=profile;
   const {error}=await supabase.rpc('wedly_save_vendor_profile',{p_profile:fields,p_offers:offers});
   if(error){setFeedback(error.code==='22023'?error.message:'Profilul nu a putut fi salvat. Verifică datele.');return;}
   setFeedback(profile.published?'Profilul și ofertele sunt vizibile în director.':'Profilul și ofertele au fost salvate ca schiță.');
  }catch{setFeedback('Salvarea nu a reușit. Încearcă din nou.');}
  finally{setBusy(false);}
 }
 async function signOut(){
  const result=await supabase?.auth.signOut();
  if(result?.error){setFeedback('Deconectarea nu a reușit. Încearcă din nou.');return;}
  location.replace('/login');
 }
 if(!profile)return <main className="shell narrow"><section className="panel">{error?<><p role="alert">{error}</p><button className="button" onClick={()=>location.reload()}>Reîncearcă</button></>:<p role="status">Se încarcă panoul furnizorului…</p>}</section></main>;
 return <LegalGate><main className="shell">
  <header className="top"><SmartHomeLogo/>{preview?<Link className="button secondary" href="/admin">Înapoi la Administrare</Link>:<button type="button" className="button secondary" onClick={()=>void signOut()}>Deconectare</button>}</header>
  {preview&&<p className="panel"><strong>Previzualizare administrator.</strong> Poți testa panoul cu date de exemplu.</p>}
  <section className={styles.welcome}>
   <h1>{profile.business_name.trim()?'Bun venit, '+profile.business_name.trim()+'!':'Bun venit în panoul furnizorului!'}</h1>
   <p>Prezintă-ți afacerea organizatorilor de nunți și botezuri. Completează profilul, apoi adaugă ofertele pe care vrei să le vadă.</p>
  </section>
  <nav className={styles.tabs} aria-label="Panoul furnizorului">
   <button type="button" className={'button '+(tab==='profile'?'':'secondary')} aria-pressed={tab==='profile'} onClick={()=>setTab('profile')}><Store size={18} aria-hidden="true"/> Profil</button>
   <button type="button" className={'button '+(tab==='offers'?'':'secondary')} aria-pressed={tab==='offers'} onClick={()=>setTab('offers')}><BriefcaseBusiness size={18} aria-hidden="true"/> Oferte ({profile.offers.length})</button>
  </nav>
  <form onSubmit={save}>
   <fieldset disabled={busy||uploading} style={{border:0,padding:0,margin:0,minWidth:0}}>
    {tab==='profile'?<>
     <section className={'panel '+styles.section}>
      <h2>Datele afacerii</h2>
      <div className="two">
       <label>Nume firmă sau brand<input required maxLength={120} value={profile.business_name} onChange={event=>field('business_name',event.target.value)}/></label>
       <label>Categorie<select value={profile.category} onChange={event=>field('category',event.target.value)}>{vendorCategories.map(category=><option key={category}>{category}</option>)}</select></label>
       <label>Localitate / zonă deservită<input required maxLength={100} value={profile.city} onChange={event=>field('city',event.target.value)}/></label>
       <label>Site<input type="url" maxLength={240} placeholder="https://" value={profile.website} onChange={event=>field('website',event.target.value)}/></label>
       <label>Email public<input type="email" maxLength={254} value={profile.contact_email} onChange={event=>field('contact_email',event.target.value)}/></label>
       <label>Telefon public<input type="tel" maxLength={30} value={profile.contact_phone} onChange={event=>field('contact_phone',event.target.value)}/></label>
      </div>
      <label>Descrierea serviciilor<textarea rows={4} maxLength={1600} value={profile.description} onChange={event=>field('description',event.target.value)}/></label>
      <label className="check-row"><input type="checkbox" checked={profile.published} onChange={event=>field('published',event.target.checked)}/> Afișează profilul și ofertele în Recomandări Wedly</label>
     </section>
     <section className={'panel '+styles.section}>
      <h2><ImagePlus size={20} aria-hidden="true"/> Logo și fotografii</h2>
      <p>Poți adăuga până la 8 fotografii. Folosește imagini JPG, PNG sau WebP de maximum 5 MB fiecare.</p>
      <div className={styles.files}>
       <label>{profile.logo?'Înlocuiește logo-ul':'Încarcă logo-ul'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{void upload(event.target.files,'logo');event.target.value='';}}/></label>
       <label>Adaugă fotografii<input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={(profile.photos?.length||0)>=8} onChange={event=>{void upload(event.target.files,'photos');event.target.value='';}}/></label>
      </div>
      <div className={styles.media}>
       {profile.logo&&<figure>{urls[profile.logo]&&<img className={styles.logo} src={urls[profile.logo]} alt="Logo-ul afacerii"/>}<button type="button" className="text-button" onClick={()=>field('logo','')}>Elimină logo-ul</button></figure>}
       {profile.photos?.map((path,index)=><figure key={path}>{urls[path]&&<img src={urls[path]} alt={'Fotografie de portofoliu '+(index+1)}/>}<button type="button" className="text-button" onClick={()=>field('photos',profile.photos?.filter(item=>item!==path)||[])}>Elimină fotografia {index+1}</button></figure>)}
      </div>
     </section>
     <section className={'panel '+styles.section}>
      <h2>Recenzii</h2>
      <p>Adaugă recenzii pe care ai permisiunea clienților să le publici.</p>
      {profile.testimonials?.map((review,index)=><fieldset className={styles.offer} key={index}><legend>Recenzia {index+1}</legend>
       <label>Numele autorului<input required maxLength={100} value={review.author} onChange={event=>editTestimonial(index,'author',event.target.value)}/></label>
       <label>Recenzia<textarea required maxLength={750} rows={3} value={review.text} onChange={event=>editTestimonial(index,'text',event.target.value)}/></label>
       <button type="button" className="text-button" onClick={()=>field('testimonials',profile.testimonials?.filter((_,i)=>i!==index)||[])}>Elimină recenzia</button>
      </fieldset>)}
      <button type="button" className="button secondary" disabled={(profile.testimonials?.length||0)>=8} onClick={()=>field('testimonials',[...(profile.testimonials||[]),{author:'',text:''}])}>Adaugă recenzie</button>
     </section>
     <section className={'panel '+styles.section}><GooglePlacePanel placeId={profile.google_place_id||''} onChange={value=>field('google_place_id',value)} preview={preview}/></section>
    </>:<section className={'panel '+styles.section}>
     <h2>Ce oferi</h2>
     <p>Adaugă meniuri, pachete, servicii sau coduri de reducere, în funcție de activitatea ta.</p>
     {profile.offers.map((offer,index)=><fieldset key={index} className={styles.offer}>
      <legend>{offer.title||'Ofertă nouă'}</legend>
      <div className="two">
       <label>Tip de ofertă<select value={offer.kind||'package'} onChange={event=>editOffer(index,'kind',event.target.value)}>{Object.entries(offerTypes).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
       <label>Titlu<input required maxLength={100} value={offer.title} onChange={event=>editOffer(index,'title',event.target.value)}/></label>
      </div>
      <label>Detalii<textarea rows={3} maxLength={1000} value={offer.details} onChange={event=>editOffer(index,'details',event.target.value)}/></label>
      <label>Preț sau condiții<input maxLength={80} placeholder="De la 1.500 lei" value={offer.price} onChange={event=>editOffer(index,'price',event.target.value)}/></label>
      {offer.kind==='discount'&&<label>Cod de reducere<input required pattern="[A-Za-z0-9_\\-]{3,30}" maxLength={30} value={offer.code||''} onChange={event=>editOffer(index,'code',event.target.value)}/></label>}
      <button type="button" className="text-button" onClick={()=>field('offers',profile.offers.filter((_,i)=>i!==index))}>Elimină oferta</button>
     </fieldset>)}
     <button type="button" className="button secondary" disabled={profile.offers.length>=10} onClick={()=>field('offers',[...profile.offers,{...emptyOffer,kind:profile.category==='Restaurant / locație'||profile.category==='Catering / tort'?'menu':'package'}])}>Adaugă ofertă</button>
    </section>}
    <div className={styles.save}><button type="submit" className="button">{preview?'Testează salvarea':busy?'Se salvează…':tab==='profile'?'Salvează profilul':'Salvează ofertele'}</button>{uploading&&<span role="status">Se încarcă imaginile…</span>}</div>
   </fieldset>
   {feedback&&<p role="status">{feedback}</p>}
  </form>
 </main></LegalGate>;
}
