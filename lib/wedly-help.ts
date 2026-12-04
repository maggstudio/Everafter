import {planFeatures,type PublicPlan} from './event-plans';

type Guide={title:string;aliases:string[];steps:string[];href:string};
export const guides:Guide[]=[
 {title:'Crearea unui eveniment',aliases:['creeaza eveniment','adaug eveniment','nunta noua','botez nou','creare eveniment','creez un eveniment','pornesc un eveniment','inregistrare cont','evenimentele mele'],steps:['Deschide Evenimentele mele și alege Creează eveniment.','Alege un pachet disponibil, selectează Nuntă sau Botez și completează numele, data și localitatea.','Confirmă declarația de organizator și salvează. Evenimentul se deschide în panou.'],href:'/events'},
 {title:'Configurarea evenimentului',aliases:['schimb data evenimentului','schimb numele mirilor','modific localitatea','configurare eveniment','locatie ceremonie','locatie restaurant','cununie civila','cununie religioasa'],steps:['Din Setări, deschide Configurarea evenimentului.','Actualizează detaliile evenimentului și locațiile pentru ceremonii sau petrecere. Verifică mesajul de sincronizare.'],href:'/setup'},
 {title:'Checklist și sarcini',aliases:['checklist','sarcina','sarcini','lista de activitati','atribui responsabil','termen limita'],steps:['Deschide Planificare → Checklist și apasă Adaugă sarcină.','Alege categoria, termenul, prioritatea și responsabilul dacă este cazul. Bifează sarcina când ai terminat.'],href:'/dashboard?view=tasks'},
 {title:'Programări și calendar',aliases:['calendar','programare','programari','intalnire','coafor','vizita la salon'],steps:['În Planificare → Calendar, alege adăugarea unei programări.','Introdu numele și data, apoi verifică programarea în calendar. Pentru alerte pe dispozitiv, verifică setările de notificare.'],href:'/dashboard?view=calendar'},
 {title:'Lista invitaților',aliases:['adaug invitat','lista invitati','invitat nou','lista de invitati','grup invitati','schimb status invitat'],steps:['Deschide Invitați și invitații → Invitați și apasă Adaugă invitat.','Completează numele sau familia, numărul de persoane și, opțional, telefonul. Folosește meniul cu trei puncte pentru editare.'],href:'/dashboard?view=guests'},
 {title:'Exportul listei de invitați',aliases:['export invitati','export lista de invitati','lista alfabetica','tiparire invitati','printez invitati','lista in ordine alfabetica','export lista invitati'],steps:['Deschide Invitați și invitații → Invitați.','Folosește opțiunea de tipărire a listei și alege ordinea alfabetică atunci când este oferită. Pentru un fișier PDF, selectează Salvează ca PDF în fereastra imprimantei.'],href:'/dashboard?view=guests'},
 {title:'Invitația digitală',aliases:['invitatie digitala','invitatii digitale','configurator invitatii','aleg model','schimb coperta invitatiei','previzualizare invitatie','creez invitatie'],steps:['Deschide Invitați și invitații → Invitație digitală și alege un model.','Personalizează textele, imaginile și detaliile. Verifică previzualizarea înainte de distribuire.','Pentru linkul individual, revino la lista invitaților și folosește meniul din dreptul invitatului.'],href:'/dashboard?view=invitations'},
 {title:'Linkul RSVP și confirmările',aliases:['rsvp','formular confirmare','confirma participarea','raspuns invitati','trimit invitatie','invitatie pe mail','link invitatie','cum confirm'],steps:['În Invitați, deschide meniul cu trei puncte din dreptul persoanei. Alege Trimite formularul RSVP sau Invitația, în funcție de pachet.','Partajează linkul individual prin WhatsApp sau email. În Extra, linkul deschide formularul simplu de confirmare.','Confirmările și refuzurile online se văd în lista invitaților. Fiecare link acceptă un singur răspuns.'],href:'/dashboard?view=guests'},
 {title:'Reamintiri prin WhatsApp',aliases:['reminder','remindere','reamintiri','reamintire whatsapp','reminder whatsapp','invitat nu a raspuns','invitat nu a confirmat','trimite reminder','whatsup'],steps:['Deschide Invitați și apasă Reamintiri WhatsApp pentru a filtra invitații cu link activ care încă nu au răspuns.','Din meniul invitatului, alege Reamintire WhatsApp. Poți edita mesajul, apoi apasă Deschide WhatsApp.','Verifică destinatarul și trimite mesajul din WhatsApp. Linkul individual se adaugă automat.'],href:'/dashboard?view=guests'},
 {title:'Planul meselor și tipărirea lui',aliases:['planul meselor','asezare la mese','asez invitatii','definesc mese','creeaza mese','export mese','tiparesc mesele','lista meselor'],steps:['În Invitați și invitații, deschide Mese. Adaugă mesele și repartizează invitații.','Verifică invitații nealocați. Folosește opțiunea de tipărire a planului, iar pentru PDF alege Salvează ca PDF în fereastra imprimantei.'],href:'/dashboard?view=seating'},
 {title:'Recepția live și afișul QR',aliases:['receptie live','cod qr','afis','afisul','afis qr','afisul cu qr','sevalet','sosiri','cine a ajuns','a1','a2','a3','a4','check in'],steps:['În Ziua evenimentului → Pagină publică, configurează și activează recepția.','În Afiș și QR, alege modelul și formatul A1, A2, A3 sau A4. Verifică previzualizarea și salvează PDF-ul pentru tipar.','Invitații scanează codul și își caută masa. În Recepție live urmărești sosirile înregistrate.'],href:'/dashboard?view=reception'},
 {title:'Evidența darului',aliases:['dar','daruri','numararea darului','numar darul','plicuri','total dar','cadouri bani'],steps:['Deschide Ziua evenimentului → Numărarea darului.','Introdu suma și moneda pentru fiecare invitat sau familie, apoi verifică totalurile pe monede.'],href:'/dashboard?view=reception'},
 {title:'Buget și cheltuieli',aliases:['buget','cheltuieli','cheltuiala','avans','scadenta','cat am cheltuit'],steps:['Deschide Buget și furnizori → Buget. Adaugă cheltuielile și urmărește totalul față de bugetul estimat.','Plățile adăugate în istoricul furnizorilor se înregistrează automat în Buget.'],href:'/dashboard?view=budget'},
 {title:'Contracte și furnizori',aliases:['furnizor','furnizori','contract','contracte','document pdf','platesc furnizor','export furnizori'],steps:['Deschide Buget și furnizori → Furnizori → Furnizorii evenimentului.','Adaugă furnizorul, suma contractată și scadența. Din rândul furnizorului poți gestiona plățile și documentele.'],href:'/dashboard?view=vendors'},
 {title:'Directorul de furnizori WEDLY',aliases:['director wedly','director furnizori','caut furnizori','caut fotograf','caut dj','oferta furnizor','lista furnizori pe categorii'],steps:['Deschide Buget și furnizori → Furnizori → Director WEDLY.','Filtrează după categorie sau caută după nume și localitate. Deschide ofertele și datele de contact ale furnizorilor publicați.'],href:'/dashboard?view=vendors'},
 {title:'Panoul furnizorului',aliases:['cont de furnizor','cont furnizor','panou furnizor','public oferta','actualizez ofertele','profil furnizor'],steps:['Pentru înscriere ai nevoie de linkul trimis de administrator. După confirmarea emailului, autentifică-te din pagina obișnuită.','În Panou furnizor, completează profilul și ofertele. Bifează afișarea în director și salvează când vrei să le publici.'],href:'/furnizori/panou'},
 {title:'Colaboratori și permisiuni',aliases:['colaborator','colaboratori','echipa','permisiuni','adaug partener','invit un prieten','acces la eveniment'],steps:['Deschide Setări → Echipa și accesul.','Invită persoana cu care organizezi evenimentul și stabilește modulele pe care le poate vedea sau modifica.'],href:'/team'},
 {title:'Notificările Wedly',aliases:['notificari','push','alerte','rezumat zilnic','interval de liniste','notificare telefon'],steps:['Deschide Setări → Notificări push și permite notificările pe dispozitiv.','Alege ce alerte vrei să primești, intervalul de liniște și opțiunile de rezumat disponibile în pachet.'],href:'/dashboard?view=notifications'},
 {title:'Autentificare și recuperarea parolei',aliases:['parola','logare','autentificare','email de confirmare','cont blocat','resetare parola'],steps:['În pagina de autentificare, folosește emailul și parola sau opțiunea de conectare oferită acolo.','Pentru resetare, apasă Ai uitat parola? și urmează linkul din email. Verifică și dosarul Spam.'],href:'/login'},
 {title:'Schimbarea sau ștergerea evenimentului',aliases:['schimb eveniment','schimb un eveniment','selectez eveniment','sterg eveniment','sterg un eveniment','sterg nunta','sterg botez'],steps:['În Evenimentele mele, apasă Deschide în dreptul evenimentului dorit.','Organizatorul poate alege Șterge și trebuie să confirme explicit. Verifică înainte că ai exportat ce vrei să păstrezi.'],href:'/events'},
 {title:'Pachetul evenimentului și upgrade',aliases:['pachete','pachet','upgrade','premium','extra','combo','abonament','pret pachet','free'],steps:['În Setări → Pachetul evenimentului poți compara funcțiile și prețurile afișate.','Organizatorul poate selecta un pachet superior dacă este disponibil pentru alegere. Modulele blocate afișează un link către comparație.'],href:'/pachete'},
];

export const starterQuestions=['Cum trimit un reminder pe WhatsApp?','Cum fac afișul cu QR?','Ce include WEDLY Extra?'];
export const normalizeHelp=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const contains=(text:string,term:string)=>(' '+text+' ').includes(' '+term+' ');

export function findGuides(question:string){
 const text=normalizeHelp(question);
 if(!text)return [];
 const ranked=guides.map(guide=>({guide,score:[normalizeHelp(guide.title),...guide.aliases].reduce((score,alias)=>{
  if(!contains(text,alias))return score;
  return score+Math.pow(alias.split(' ').length,2);
 },0)})).filter(item=>item.score>0).sort((a,b)=>b.score-a.score);
 return ranked.filter(item=>item.score>=ranked[0].score*0.75).slice(0,3).map(item=>item.guide);
}

export function catalogAnswer(question:string,plans:PublicPlan[]){
 const text=normalizeHelp(question);
 const named=plans.filter(plan=>contains(text,normalizeHelp(plan.label))||contains(text,plan.code)||plan.code==='plus'&&contains(text,'extra'));
 if(named.length)return named.map(plan=>{
  const price=new Intl.NumberFormat('ro-RO').format(plan.price_ron);
  const scope=plan.code==='combo'?'pentru o nuntă și un botez':'per eveniment';
  return plan.label+' — '+price+' lei '+scope+'. Include: '+(planFeatures.filter(([key])=>plan.features[key]).map(([,label])=>label).join(', ')||'consultă cardul pachetului')+'.';
 });
 const feature=planFeatures.find(([key,label])=>contains(text,normalizeHelp(label))||key==='invitations'&&contains(text,'invitatiile digitale')||key==='guest_rsvp'&&contains(text,'confirmarile online'));
 if(feature){
  const [key,label]=feature;
  const included=plans.filter(plan=>plan.features[key]).map(plan=>plan.label);
  return [included.length?'Găsești funcția „'+label+'” în '+included.join(', ')+'.':'Funcția „'+label+'” nu apare în pachetele vizibile acum.'];
 }
 return plans.map(plan=>plan.label+' — '+new Intl.NumberFormat('ro-RO').format(plan.price_ron)+' lei'+(plan.code==='combo'?' / o nuntă și un botez':' / eveniment')+'.');
}
