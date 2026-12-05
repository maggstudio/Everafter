'use client';
import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';
import {vendorMediaUrls} from '../../lib/vendor-media';
import {offerTypes,vendorCategories,type VendorListing} from '../../lib/vendor-directory';

const pageSize=20;
export default function VendorDirectory({weddingId}:{weddingId:string}){
 const [category,setCategory]=useState('');
 const [input,setInput]=useState('');
 const [search,setSearch]=useState('');
 const [page,setPage]=useState(0);
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
 const [media,setMedia]=useState<Record<string,string>>({});
 const [results,setResults]=useState<VendorListing[]>([]);
 useEffect(()=>{
  let active=true;
  setStatus('loading');
  async function fetchListings(){
   try{
    if(!supabase)throw Error();
    const {data,error}=await supabase.rpc('wedly_vendor_directory',{p_wedding:weddingId,p_category:category||null,p_search:search,p_offset:page*pageSize});
    if(error)throw error;
    if(active){setResults((data||[]) as VendorListing[]);setStatus('ready');}
   }catch{if(active)setStatus('error');}
  }
  void fetchListings();
  return()=>{active=false;};
 },[weddingId,category,search,page]);
 const listings=results.slice(0,pageSize);
 useEffect(()=>{
  let active=true;
  const paths=results.slice(0,pageSize).flatMap(vendor=>[vendor.logo||'',...(vendor.photos||[])]).filter(Boolean);
  setMedia({});
  void vendorMediaUrls(paths).then(urls=>{if(active)setMedia(urls);}).catch(()=>{});
  return()=>{active=false;};
 },[results]);
 return <section className="panel">
  <h2>Recomandări Wedly <span className="pill">În curând</span></h2>
  <form onSubmit={e=>{e.preventDefault();setPage(0);setSearch(input.trim());}}>
   <div className="two">
    <label>Nume sau localitate<input type="search" maxLength={100} value={input} onChange={e=>setInput(e.target.value)}/></label>
    <label>Categorie<select value={category} onChange={e=>{setPage(0);setCategory(e.target.value);}}><option value="">Toate categoriile</option>{vendorCategories.map(item=><option key={item}>{item}</option>)}</select></label>
   </div>
   <button type="submit" className="button secondary">Caută</button>
  </form>
  {status==='loading'&&<p role="status">Se încarcă furnizorii…</p>}
  {status==='error'&&<p role="alert">Directorul nu este disponibil momentan.</p>}
  {status==='ready'&&listings.length===0&&<p>Nu am găsit furnizori pentru filtrele alese.</p>}
  {status==='ready'&&vendorCategories.map(item=>{
   const group=listings.filter(vendor=>vendor.category===item);
   if(!group.length)return null;
   return <section key={item}><h3>{item}</h3>
    {group.map(vendor=><article className="panel" key={vendor.id} style={{overflowWrap:'anywhere'}}>
     {vendor.logo&&media[vendor.logo]&&<img src={media[vendor.logo]} alt="" loading="lazy" style={{width:60,height:60,objectFit:'contain',borderRadius:10}}/>}
     <h4>{vendor.business_name}</h4>
     <p><strong>{vendor.city}</strong></p><p style={{whiteSpace:'pre-line'}}>{vendor.description}</p>
     {vendor.offers.length>0&&<details><summary>Vezi ofertele ({vendor.offers.length})</summary><ul>{vendor.offers.map((offer,i)=><li key={i}><small>{offerTypes[offer.kind||'package']}</small> <strong>{offer.title}</strong>{offer.kind==='discount'&&offer.code&&<p>Cod: <code>{offer.code}</code></p>}{offer.price&&<p>{offer.price}</p>}{offer.details&&<p style={{whiteSpace:'pre-line'}}>{offer.details}</p>}</li>)}</ul></details>}
     {!!vendor.photos?.length&&<details><summary>Fotografii</summary><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,120px),1fr))',gap:8,margin:'10px 0'}}>{vendor.photos.map((path,index)=>media[path]&&<img key={path} src={media[path]} alt={'Portofoliu · '+vendor.business_name+' · '+(index+1)} loading="lazy" style={{width:'100%',aspectRatio:'4/3',objectFit:'cover',borderRadius:10}}/>)}</div></details>}
     {!!vendor.testimonials?.length&&<details><summary>Recenzii furnizate de afacere</summary>{vendor.testimonials.map((review,index)=><blockquote key={index}><p>{review.text}</p><cite>{review.author}</cite></blockquote>)}</details>}
     <div className="row-controls">
      {vendor.google_place_id&&<a href={'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:vendor.business_name,query_place_id:vendor.google_place_id})} target="_blank" rel="noopener noreferrer">Recenzii pe Google Maps</a>}
      {vendor.contact_phone&&<a href={'tel:'+vendor.contact_phone.replace(/[^+0-9]/g,'')}>Telefon</a>}
      {vendor.contact_email&&<a href={'mailto:'+encodeURIComponent(vendor.contact_email)}>Email</a>}
      {/^https?:\/\//i.test(vendor.website)&&<a href={vendor.website} target="_blank" rel="noopener noreferrer">Site</a>}
     </div>
    </article>)}
   </section>;
  })}
  {status==='ready'&&(page>0||results.length>pageSize)&&<nav className="row-controls" aria-label="Paginare furnizori">
   <button type="button" className="button secondary" disabled={page===0} onClick={()=>setPage(value=>value-1)}>Anterior</button>
   <span>Pagina {page+1}</span>
   <button type="button" className="button secondary" disabled={results.length<=pageSize} onClick={()=>setPage(value=>value+1)}>Următor</button>
  </nav>}
 </section>;
}
