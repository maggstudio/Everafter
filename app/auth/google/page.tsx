'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {supabase} from '../../../lib/supabase';
import {readVendorSignupIntent,vendorSignupKey} from '../../../lib/vendor-signup-intent';
import {signupConsentMetadata} from '../../components/SignupConsents';

export default function GoogleCallback(){
 const [error,setError]=useState(false);
 const [retryUrl,setRetryUrl]=useState('/login');
 useEffect(()=>{
  let active=true;
  async function finish(){
   let vendor:ReturnType<typeof readVendorSignupIntent>=null;
   try{
    if(!supabase)throw Error();
    let pending:string|null=null;
    try{pending=sessionStorage.getItem(vendorSignupKey);}catch{}
    vendor=readVendorSignupIntent(pending);
    if(pending!==null&&!vendor)throw Error();
    const query=new URLSearchParams(location.search);
    const hash=new URLSearchParams(location.hash.slice(1));
    if(query.has('error')||hash.has('error'))throw Error();
    const {data,error}=await supabase.auth.getSession();
    if(error||!data.session)throw Error();
    if(!active)return;
    if(vendor){
     const {data:valid,error:inviteError}=await supabase.rpc('wedly_valid_vendor_invite',{p_token:vendor.token});
     if(inviteError||valid!==true)throw Error();
     const metadata=signupConsentMetadata({adult:true,legal:true,promotions:vendor.promotions});
     const {error:metadataError}=await supabase.auth.updateUser({data:{...metadata,wedly_vendor_invite:vendor.token}});
     if(metadataError)throw metadataError;
     const {data:allowed,error:portalError}=await supabase.rpc('wedly_vendor_portal_status');
     if(portalError||allowed!==true)throw Error();
     const {data:accepted,error:termsError}=await supabase.rpc('wedly_accept_terms',{p_version:metadata.terms_version,p_accepted:true});
     if(termsError||accepted!==true)throw Error();
     try{sessionStorage.removeItem(vendorSignupKey);}catch{}
     if(active)location.replace('/furnizori/panou');
     return;
    }
    location.replace('/events');
   }catch{
    if(active){
     try{sessionStorage.removeItem(vendorSignupKey);}catch{}
     history.replaceState(null,'','/auth/google');
     if(vendor)setRetryUrl('/furnizori/inscriere#token='+encodeURIComponent(vendor.token));
     setError(true);
    }
   }
  }
  void finish();
  return()=>{active=false;};
 },[]);
 return <main className="shell narrow"><section className="panel">
  <h1>{error?'Conectarea nu a reușit':'Finalizăm autentificarea Google…'}</h1>
  {error&&<><p>Încearcă din nou sau folosește adresa de email.</p><Link className="button" href={retryUrl}>{retryUrl==='/login'?'Înapoi la autentificare':'Înapoi la înscriere'}</Link></>}
 </section></main>;
}
