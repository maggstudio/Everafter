import './style.css';
import Providers from './providers';
import type {Metadata,Viewport} from 'next';
import {ThemeController} from './components/ThemeSettings';
import WedlyAssistant from './components/WedlyAssistant';
import PwaInstall from './components/PwaInstall';
export const viewport:Viewport={themeColor:'#50205E',viewportFit:'cover'};
export const metadata:Metadata = {manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'WEDLY',statusBarStyle:'default'},icons:{apple:'/pwa/icon/180',icon:'/brand/wedly-icon.svg'},metadataBase:new URL('https://www.wedly.ro'),title:{default:'WEDLY | Organizarea evenimentelor fără stres',template:'%s | WEDLY'},description:'Platformă de organizare a nunților și botezurilor din România',openGraph:{type:'website',locale:'ro_RO',siteName:'WEDLY',title:'WEDLY | Organizarea nunților și botezurilor',description:'Invitații digitale, RSVP, buget, mese și planificare într-un singur loc.',url:'https://www.wedly.ro'},robots:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="ro" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem("wedly-theme");document.documentElement.dataset.wedlyTheme=(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))?"dark":"light"}catch(e){}`}}/></head><body><Providers><ThemeController/><WedlyAssistant>{children}</WedlyAssistant><PwaInstall/></Providers></body></html>}
