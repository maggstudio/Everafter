import {createClient} from '@supabase/supabase-js';
import {NextResponse} from 'next/server';
import {isVendorInviteToken} from '../../../lib/vendor-signup-intent';

const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'};

export async function GET(request:Request,{params}:{params:Promise<{code:string}>}){
 const {code}=await params;
 const destination=new URL('/furnizori/inscriere',request.url);
 const normalized=code.toUpperCase().replace(/[- ]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
 if(!/^[0-9A-HJKMNP-TV-Z]{12}$/.test(normalized))return NextResponse.redirect(destination,{status:302,headers});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!anon)return new Response('Înscrierea furnizorilor este temporar indisponibilă.',{status:503,headers});
 const db=createClient(url,anon,{auth:{persistSession:false}});
 const {data,error}=await db.rpc('wedly_resolve_vendor_short_code',{p_code:normalized});
 if(error)return new Response('Înscrierea furnizorilor este temporar indisponibilă.',{status:503,headers});
 if(typeof data==='string'&&isVendorInviteToken(data))destination.hash=new URLSearchParams({token:data}).toString();
 return NextResponse.redirect(destination,{status:302,headers});
}
