import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import BrandLogo from '../components/BrandLogo';
import styles from './demo.module.css';

export const metadata: Metadata = {
  title: 'Demo WEDLY · De la planificare la recepție',
  description: 'Vezi ecranele WEDLY pentru organizarea nunții sau a botezului: checklist, calendar, invitații digitale, RSVP, mese, recepție cu QR și registrul darurilor.',
};

const steps = [
  {
    "id": "eveniment",
    "title": "Creezi nunta sau botezul",
    "description": "Alegi tipul evenimentului, treci numele, data și orașul, apoi completezi locațiile. Poți invita partenerul sau un colaborator și alegi ce secțiuni poate vedea și modifica.",
    "images": [
      {
        "name": "eveniment",
        "caption": "Formularul de creare a unui eveniment în Wedly",
        "width": 802,
        "height": 655
      }
    ],
    "linkText": "Eveniment"
  },
  {
    "id": "planificare",
    "title": "Îți organizezi sarcinile și programările",
    "description": "Bifezi ce ai rezolvat, atribui sarcini echipei și pui degustarea, întâlnirile și termenele în calendar. Poți exporta programările în format calendar și activa notificările după ce instalezi Wedly pe telefon.",
    "images": [
      {
        "name": "checklist",
        "caption": "Checklist cu sarcini, priorități și termene",
        "width": 962,
        "height": 882
      },
      {
        "name": "calendar",
        "caption": "Calendarul cu programări și scadențe",
        "width": 934,
        "height": 1560
      }
    ],
    "linkText": "Planificare"
  },
  {
    "id": "buget",
    "title": "Urmărești bugetul și furnizorii",
    "description": "Centralizezi furnizorii, documentele și avansurile. Bugetul îți arată cheltuielile înregistrate și cât ți-a rămas din suma planificată.",
    "images": [
      {
        "name": "buget",
        "caption": "Dashboardul de buget și cheltuieli",
        "width": 1070,
        "height": 1074
      }
    ],
    "linkText": "Buget"
  },
  {
    "id": "invitatie",
    "title": "Adaugi invitații și creezi invitația digitală",
    "description": "Adaugi persoane sau familii în listă. În editor alegi un model și personalizezi coperta, mesajul, locațiile și formularul de confirmare. Apoi publici invitația.",
    "images": [
      {
        "name": "editor",
        "caption": "Editorul Wedly pentru personalizarea invitației digitale",
        "width": 1320,
        "height": 948
      },
      {
        "name": "invitatie",
        "caption": "Coperta invitației digitale a Anei și a lui Andrei",
        "width": 1002,
        "height": 738
      }
    ],
    "linkText": "Invitație"
  },
  {
    "id": "distribuire",
    "title": "Trimiți invitația pe WhatsApp sau prin email",
    "description": "Din fișa invitatului generezi linkul personal. Alegi WhatsApp pentru a deschide mesajul pregătit sau Email pentru a-l deschide în aplicația ta de mail. Poți copia și linkul sau mesajul complet.",
    "images": [
      {
        "name": "distribuire",
        "caption": "Opțiunile de partajare, inclusiv WhatsApp, Email și copierea linkului",
        "width": 440,
        "height": 562
      }
    ],
    "linkText": "Distribuire"
  },
  {
    "id": "confirmari",
    "title": "Urmărești cine vine și câte locuri pregătești",
    "description": "Invitatul deschide linkul, confirmă sau refuză și indică numărul de persoane dacă participă. În Wedly vezi confirmările, refuzurile și răspunsurile în așteptare, grupate în lista ta.",
    "images": [
      {
        "name": "formular",
        "caption": "Formularul RSVP pe care îl vede invitatul",
        "width": 402,
        "height": 481
      },
      {
        "name": "rsvp",
        "caption": "Lista organizatorului cu invitați confirmați, refuzați și în așteptare",
        "width": 1070,
        "height": 1128
      }
    ],
    "linkText": "RSVP"
  },
  {
    "id": "mese",
    "title": "Definiți mesele și așezați invitații",
    "description": "Alegi numele, forma și capacitatea meselor, le poziționezi pe planul sălii și repartizezi familiile sau grupurile. Vezi locurile ocupate și invitații care mai au nevoie de o masă.",
    "images": [
      {
        "name": "mese",
        "caption": "Planul vizual al sălii și repartizarea invitaților la mese",
        "width": 922,
        "height": 1560
      }
    ],
    "linkText": "Mese"
  },
  {
    "id": "exporturi",
    "title": "Pregătești listele pentru locație",
    "description": "Din lista invitaților alegi ordinea alfabetică sau ordinea meselor. Poți imprima lista ori o poți salva ca PDF. Din planificarea meselor poți tipări și repartizarea pe fiecare masă.",
    "images": [
      {
        "name": "exporturi",
        "caption": "Opțiunile de imprimare și salvare ca PDF pentru lista invitaților",
        "width": 908,
        "height": 136
      },
      {
        "name": "pdf-alfabetic",
        "caption": "Lista invitaților în ordine alfabetică, gata de imprimare",
        "width": 940,
        "height": 370
      },
      {
        "name": "pdf-mese",
        "caption": "Lista invitaților în ordinea meselor, gata de imprimare",
        "width": 940,
        "height": 370
      }
    ],
    "linkText": "Liste PDF"
  },
  {
    "id": "afis",
    "title": "Pui la intrare afișul de recepție cu QR",
    "description": "Personalizezi afișul de bun venit și îl tipărești în A4 sau A3. Scanează codul din exemplu ca să vezi secțiunea de mai jos, cu ecranul pe care îl vede un invitat.",
    "images": [
      {
        "name": "afis",
        "caption": "Afișul Wedly de bun venit cu un cod QR care duce la exemplul de recepție",
        "width": 420,
        "height": 595
      }
    ],
    "linkText": "Afiș QR"
  },
  {
    "id": "dupa-scanare",
    "title": "Invitații își găsesc singuri masa",
    "description": "După scanare, invitatul caută numele său sau al familiei. Wedly afișează masa și o evidențiază pe planul sălii. În exemplu, Maria și Vlad văd unde se află Masa 1.",
    "images": [
      {
        "name": "receptie",
        "caption": "Pagina de recepție pe telefon cu Masa 1 evidențiată pe planul sălii",
        "width": 436,
        "height": 1220
      }
    ],
    "linkText": "Recepție"
  },
  {
    "id": "sosiri",
    "title": "Urmărești sosirile pe măsură ce se înregistrează",
    "description": "Când un invitat își selectează numele și i se afișează masa, sosirea apare automat în panoul mirilor. Poți marca sosiri și manual. Numărul persoanelor prezente este estimat pe baza grupurilor înregistrate.",
    "images": [
      {
        "name": "sosiri",
        "caption": "Panoul de check-in cu grupuri sosite, persoane estimate și ocuparea meselor",
        "width": 1002,
        "height": 1150
      }
    ],
    "linkText": "Sosiri"
  },
  {
    "id": "daruri",
    "title": "La final, centralizezi darurile",
    "description": "Înregistrezi suma pentru fiecare invitat sau familie în lei ori euro. Wedly calculează totalul separat pe fiecare monedă și îți permite să imprimi registrul sau să îl salvezi ca PDF.",
    "images": [
      {
        "name": "daruri",
        "caption": "Registrul darurilor cu sume pe familie și totaluri separate în lei și euro",
        "width": 1002,
        "height": 880
      }
    ],
    "linkText": "Daruri"
  }
];

export default function Demo() {
  return (
    <main className="landing">
      <header className="top">
        <Link href="/" className="brand"><BrandLogo showMotto /></Link>
        <nav aria-label="Navigare principală"><Link href="/login">Autentificare</Link></nav>
      </header>
      <section className="demo-intro">
        <span className="eyebrow">DEMO WEDLY</span>
        <h1>Cum își organizează Ana și Andrei nunta</h1>
        <p>Vezi fiecare etapă în imagini din platformă, cu un eveniment și invitați fictivi. Începe cu planificarea sau sari direct la etapa care te interesează.</p>
        <Link href="/login?mode=signup" className="button">Creează cont gratuit</Link>
      </section>
      <div className={styles.journey}>
        <nav aria-label="Etapele organizării">
          {steps.map(step => <a key={step.id} href={'#' + step.id}>{step.linkText}</a>)}
        </nav>
        {steps.map((step, index) => (
          <section id={step.id} key={step.id} className={'panel ' + styles.step} aria-labelledby={step.id + '-title'}>
            <span className="eyebrow">PASUL {index + 1} DIN {steps.length}</span>
            <h2 id={step.id + '-title'}>{step.title}</h2>
            <p>{step.description}</p>
            {step.id === 'afis' && <p><a href="#dupa-scanare">Vezi pagina de după scanare</a></p>}
            <div className={styles.gallery}>
              {step.images.map(image => {
                const src = '/demo/' + image.name + '.webp';
                return (
                  <figure key={image.name} className={image.width < image.height && image.width <= 440 ? styles.portrait : undefined}>
                    <a href={src} aria-label={'Deschide imaginea la dimensiune completă: ' + image.caption}>
                      <Image src={src} width={image.width} height={image.height} unoptimized alt={image.caption} />
                    </a>
                    <figcaption>{image.caption}</figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
        <section className={'panel landing-next ' + styles.cta}>
          <h2>Organizează propriul eveniment cu WEDLY</h2>
          <p>Creează o nuntă sau un botez și începe cu lista de invitați sau cu bugetul. Accesul este gratuit în perioada de lansare, fără card bancar.</p>
          <Link className="button" href="/login?mode=signup">Creează cont gratuit</Link>
        </section>
      </div>
      <footer className="public-footer">
        <Link href="/">Prima pagină</Link>
        <Link href="/confidentialitate">Confidențialitate</Link>
        <Link href="/termeni">Termeni și condiții</Link>
      </footer>
    </main>
  );
}
