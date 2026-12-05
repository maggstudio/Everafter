'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {supabase} from '../../../lib/supabase';
import {vendorCategories,type VendorOffer,type VendorProfile} from '../../../lib/vendor-directory';
import LegalGate from '../../components/LegalGate';
import SmartHomeLogo from '../../components/SmartHomeLogo';

const previewProfile:VendorProfile={
 id:'preview',business_name:'Studio Aurora',category:'Foto / Video',city:'Craiova',
 description:'Fotografie și film pentru nunți și botezuri.',contact_email:'contact@example.com',
 contact_phone:'',website:'',published:false,
 offers:[{title:'Fotografie de eveniment',details:'Pregătiri, ceremonie și petrecere.',price:'De la 1.500 lei'}],
};
const emptyOffer:VendorOffer={title:'',details:'',price:''};
export default function VendorPortal(){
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
 function field<K extends keyof VendorProfile>(key:K,value:VendorProfile[K]){
  setProfile(current=>current?{...current,[key]:value}:current);
 }
 function editOffer(index:number,key:keyof VendorOffer,value:string){
  setProfile(current=>current?{...current,offers:current.offers.map((offer,i)=>i===index?{...offer,[key]:value}:offer)}:current);
 }
 async function save(event:React.FormEvent){
  event.preventDefault();
  if(!supabase||!profile||busy)return;
  if(preview){setFeedback('Datele de exemplu rămân în această fereastră.');return;}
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
  <form onSubmit={save}>
   <fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0}}>
    <section className="panel">
     <h1>Panou furnizor</h1>
     <h2>Profil în director</h2>
     <div className="two">
      <label>Nume firmă sau brand<input required maxLength={120} value={profile.business_name} onChange={e=>field('business_name',e.target.value)}/></label>
      <label>Categorie<select value={profile.category} onChange={e=>field('category',e.target.value)}>{vendorCategories.map(category=><option key={category}>{category}</option>)}</select></label>
      <label>Localitate / zonă deservită<input required maxLength={100} value={profile.city} onChange={e=>field('city',e.target.value)}/></label>
      <label>Site<input type="url" maxLength={240} placeholder="https://" value={profile.website} onChange={e=>field('website',e.target.value)}/></label>
      <label>Email public<input type="email" maxLength={254} value={profile.contact_email} onChange={e=>field('contact_email',e.target.value)}/></label>
      <label>Telefon public<input type="tel" maxLength={30} value={profile.contact_phone} onChange={e=>field('contact_phone',e.target.value)}/></label>
     </div>
     <label>Descriere servicii<textarea rows={4} maxLength={1600} value={profile.description} onChange={e=>field('description',e.target.value)}/></label>
     <label className="check-row"><input type="checkbox" checked={profile.published} onChange={e=>field('published',e.target.checked)}/> Afișează profilul și ofertele în directorul WEDLY</label>
    </section>
    <section className="panel">
     <h2>Ofertele mele</h2>
     {profile.offers.map((offer,index)=><fieldset key={index} className="panel">
      <legend>Oferta {index+1}</legend>
      <label>Titlu<input required maxLength={100} value={offer.title} onChange={e=>editOffer(index,'title',e.target.value)}/></label>
      <label>Detalii<textarea rows={3} maxLength={1000} value={offer.details} onChange={e=>editOffer(index,'details',e.target.value)}/></label>
      <label>Preț sau condiții<input maxLength={80} placeholder="De la 1.500 lei" value={offer.price} onChange={e=>editOffer(index,'price',e.target.value)}/></label>
      <button type="button" className="button secondary" onClick={()=>field('offers',profile.offers.filter((_,i)=>i!==index))}>Elimină oferta</button>
     </fieldset>)}
     <button type="button" className="button secondary" disabled={profile.offers.length>=10} onClick={()=>field('offers',[...profile.offers,{...emptyOffer}])}>Adaugă ofertă</button>
    </section>
    <div className="actions"><button type="submit" className="button">{preview?'Testează salvarea':busy?'Se salvează…':'Salvează profilul și ofertele'}</button></div>
   </fieldset>
   {feedback&&<p role="status">{feedback}</p>}
  </form>
 </main></LegalGate>;
}
