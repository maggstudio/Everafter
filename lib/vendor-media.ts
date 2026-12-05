import {supabase} from './supabase';
export const vendorMediaBucket='wedly-vendor-media';

export async function vendorMediaUrls(paths:string[]){
 if(!supabase||!paths.length)return {};
 const {data}=await supabase.storage.from(vendorMediaBucket).createSignedUrls([...new Set(paths)],300);
 return Object.fromEntries((data||[]).flatMap(item=>item.path&&item.signedUrl?[[item.path,item.signedUrl]]:[]));
}
