export const vendorSignupKey='wedly-vendor-google-signup';
export const isVendorInviteToken=(token:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(token);

export function readVendorSignupIntent(value:string|null,now=Date.now()){
 if(value===null)return null;
 try{
  const {token,promotions,createdAt}=JSON.parse(value);
  if(typeof token==='string'&&isVendorInviteToken(token)&&typeof promotions==='boolean'&&
     Number.isFinite(createdAt)&&createdAt<=now&&now-createdAt<=15*60*1000)return {token,promotions};
 }catch{}
 return null;
}

export function normalizeVendorInviteCode(value:string){
 const code=value.toUpperCase().replace(/[-\s]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
 return /^[0-9A-HJKMNP-TV-Z]{12}$/.test(code)?code:null;
}
