import {PublicThemeControl} from './components/ThemeSettings';
import SmartHomeLogo from './components/SmartHomeLogo';
import AccountNavLink from './components/AccountNavLink';
import Link from 'next/link';
export const metadata={alternates:{canonical:'https://www.wedly.ro/'}};
const highlights=[
 {icon:'✉',number:'01',title:'Personalizezi invitația',description:'Alegi un model, personalizezi invitația și trimiți linkul prin WhatsApp sau email.'},
 {icon:'♡',number:'02',title:'Vezi cine vine',description:'Confirmările, refuzurile și numărul de persoane apar în lista ta de invitați.'},
 {icon:'▦',number:'03',title:'Așezi invitații la mese',description:'Repartizezi familiile pe planul sălii și salvezi lista meselor pentru locație.'},
 {icon:'✦',number:'04',title:'Controlezi furnizorii și bugetul',description:'Vezi cât ai plătit și ce mai ai de achitat. Păstrezi documentele lângă furnizori.'},
 {icon:'◷',number:'05',title:'Ții pasul cu pregătirile',description:'Împarți sarcinile, pui programările în calendar și poți activa notificările pe telefon.'},
 {icon:'₾',number:'06',title:'Gestionezi sosirile și darurile',description:'Invitații își găsesc masa cu un cod QR. Tu urmărești sosirile și notezi darurile în lei sau euro.'}
];
export default function Home(){
 return <main className="landing"><header className="top"><SmartHomeLogo showMotto/><nav aria-label="Navigare principală"><PublicThemeControl/><AccountNavLink/></nav></header>
 <section className="hero christmas-hero">
 <div className="christmas-ribbon">🎄 OFERTĂ SPECIALĂ DE CRĂCIUN · WEDLY 2027</div>
 <span className="eyebrow">PENTRU NUNȚI ȘI BOTEZURI · ROMÂNIA</span>
 <h1>Nunta sau botezul tău,<br/><em>organizat într-un singur loc.</em></h1>
 <p className="christmas-lead">Trimite invitațiile printr-un link, vezi cine vine și pregătește mesele. Urmărești bugetul și programările până în ziua evenimentului.</p>
 <div className="actions christmas-actions"><Link className="button christmas-primary" href="/login?mode=signup">Creează cont gratuit</Link><Link className="button secondary" href="/demo">Vezi demo-ul</Link></div>
 <p className="christmas-trust">Gratuit în perioada de lansare. Fără card bancar.</p>
 </section>
 <section className="landing-superpowers" id="functionalitati" aria-labelledby="landing-superpowers-title"><div className="landing-superpowers-head"><div><span className="eyebrow">CUM FUNCȚIONEAZĂ</span><h2 id="landing-superpowers-title">De la prima invitație<br/><em>până în ziua evenimentului.</em></h2><p>Planifici în ritmul tău și poți invita partenerul sau echipa să te ajute.</p></div></div><div className="landing-power-grid">{highlights.map((item,i)=><article className={'landing-power-card'+(i===0?' landing-power-primary':'')} key={item.number}><div className="landing-power-top"><span className="landing-power-icon" aria-hidden="true">{item.icon}</span></div><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></section>
 <section className="landing-product-teaser"><div><span className="eyebrow">O PRIVIRE ÎN INTERIOR</span><h2>Vezi cum arată o nuntă în WEDLY</h2><p>Urmărește nunta Anei și a lui Andrei în capturi din platformă, de la prima invitație până la recepția cu QR.</p><Link className="button secondary" href="/demo">Explorează demo-ul</Link></div><div className="landing-teaser-preview" aria-hidden="true"><span>WEDLY · Panou eveniment</span><strong>Ana & Andrei</strong><div><span>Invitați <b>86 / 150</b></span><span>Sarcini <b>12 / 20</b></span><span>Buget <b>80.000 lei</b></span></div></div></section> <section className="panel landing-next"><h2>Începe cu propriul eveniment</h2><p>Alegi nunta sau botezul, adaugi data și poți începe cu lista de invitați.</p><div className="actions"><Link className="button" href="/login?mode=signup">Creează cont gratuit</Link><Link className="button secondary" href="/login">Am deja cont</Link></div></section>
 <footer className="public-footer"><span>© {new Date().getFullYear()} WEDLY · România · Planifică. Organizează. Celebrează.</span><nav aria-label="Informații"><Link href="/confidentialitate">Confidențialitate</Link><Link href="/termeni">Termeni și condiții</Link><Link href="/contact">Contact</Link></nav></footer></main>
}
