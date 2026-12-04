import {planFeatures,type PublicPlan} from './event-plans';

type Guide={title:string;aliases:string[];steps:string[];href:string};
export const guides:Guide[]=[
 {title:'Crearea unui eveniment',aliases:['creeaza eveniment','adaug eveniment','nunta noua','botez nou','creare eveniment','creez un eveniment','pornesc un eveniment','inregistrare cont','evenimentele mele'],steps:["Autentifică-te și deschide Evenimentele mele. Apasă + Creează eveniment.","Verifică pachetele și alege unul disponibil. Selectează Nuntă sau Botez.","Introdu numele, data și localitatea. Pentru botez, completează numele copilului, iar pentru nuntă adaugă detaliile de familie dacă le ai.","Bifează declarația organizatorului și salvează. Evenimentul se deschide în panou. Detaliile suplimentare se completează în Setări → Configurarea evenimentului."],href:'/events'},
 {title:'Configurarea evenimentului',aliases:['schimb data evenimentului','schimb numele mirilor','modific localitatea','configurare eveniment','locatie ceremonie','locatie restaurant','cununie civila','cununie religioasa'],steps:["Deschide evenimentul dorit din Evenimentele mele.","Intră în Setări → Configurarea evenimentului. Actualizează numele, data, localitatea și datele de bază.","Completează sau corectează locațiile pentru cununia civilă, ceremonia religioasă și petrecere, după tipul evenimentului.","Verifică mesajul de sincronizare și redeschide previzualizarea invitației dacă ai modificat informații folosite acolo."],href:'/setup'},
 {title:'Numele nașilor și detaliile de familie',aliases:['nasi','nasa','nas','numele nasilor','unde scriu numele nasilor','adaug nasii','schimb nasii','trec nasii la nunta','nasii copilului','nasi botez','pereche de nasi','perechi de nasi','familie si traditii','parintii miresei','parintii mirelui','mosii copilului'],steps:[
  'Deschide evenimentul, apoi mergi la Setări → Configurarea evenimentului → Familie și tradiții.',
  'La nuntă, scrie ambele nume în câmpul Perechea 1 din Perechi de nași. Pentru încă o pereche, apasă + Pereche de nași.',
  'La botez, scrie numele în câmpul Nașii copilului.',
  'Așteaptă confirmarea salvării. Dacă folosești o invitație digitală, verifică în previzualizare că numele apar cum dorești.',
 ],href:'/setup'},
 {title:'Checklist și sarcini',aliases:['checklist','sarcina','sarcini','lista de activitati','atribui responsabil','termen limita'],steps:["Intră în Planificare → Checklist pentru a vedea sarcinile și sugestiile disponibile.","Apasă Adaugă sarcină. Scrie titlul, alege categoria sau creează una nouă.","Adaugă termen, prioritate și responsabil dacă sunt relevante, apoi apasă Adaugă.","Folosește filtrele pentru a găsi sarcinile și bifează-le pe cele finalizate. Poți reveni pentru a edita o sarcină când se schimbă planul."],href:'/dashboard?view=tasks'},
 {title:'Programări și calendar',aliases:['calendar','programare','programari','intalnire','coafor','vizita la salon'],steps:["Deschide Planificare și selectează Calendar.","Adaugă programarea cu numele și data. Completează detaliile pe care le cere formularul.","Verifică dacă programarea apare la data aleasă. Dacă vrei o alertă pe dispozitiv, verifică opțiunea Programări din Setări → Notificări push."],href:'/dashboard?view=calendar'},
 {title:'Lista invitaților',aliases:['adaug invitat','lista invitati','invitat nou','lista de invitati','grup invitati','schimb status invitat'],steps:["Deschide Invitați și invitații → Invitați. Apasă Adaugă invitat.","Introdu numele sau familia, grupul și numărul de persoane. Poți adăuga telefonul și note.","Verifică persoana în listă. Folosește meniul cu trei puncte pentru a edita datele, a trimite linkul sau a elimina invitatul.","Pentru un invitat care a răspuns online, statusul RSVP este preluat automat în listă."],href:'/dashboard?view=guests'},
 {title:'Exportul listei de invitați',aliases:['export invitati','export lista de invitati','lista alfabetica','tiparire invitati','printez invitati','lista in ordine alfabetica','export lista invitati'],steps:["Intră în Invitați și invitații → Invitați.","La opțiunile de tipărire, alege Ordine alfabetică sau Ordinea meselor. Exportul include lista completă.","Apasă Printează / Salvează PDF. Alege imprimanta sau Salvează ca PDF și verifică titlul și ordinea înainte de confirmare."],href:'/dashboard?view=guests'},
 {title:'Schimbarea modelului invitației digitale',aliases:['schimb modelul invitatiei digitale','schimb model invitatie','aleg alt model invitatie','alt design invitatie','inlocuiesc model invitatie','modific modelul invitatiei','schimb template invitatie','schimb sablon invitatie','modelul invitatiei digitale','schimb coperta invitatiei'],steps:[
  'Deschide evenimentul, apoi mergi la Invitați și invitații → Invitație digitală.',
  'Apasă Modifică invitația dacă ai publicat-o sau Continuă configurarea dacă ai o ciornă. Pentru prima invitație, apasă Creează invitația.',
  'În bara de pași a configuratorului, revino la Alege modelul. Apasă Previzualizează pe modelul dorit, apoi închide previzualizarea și apasă Alege modelul.',
  'Dacă apare mesajul „Înlocuiești designul curent?”, confirmă doar dacă vrei să schimbi designul în lucru. Revizuiește apoi detaliile, mesajele și formularul RSVP în noul model.',
  'Mergi la Verifică și publică, verifică aspectul și apasă Publică invitația în Premium sau Salvează invitația în Free ori Extra. Distribuirea invitației personalizate este disponibilă în Premium.',
 ],href:'/dashboard?view=invitations'},
 {title:'Invitația digitală',aliases:['invitatie digitala','invitatii digitale','configurator invitatii','aleg model','previzualizare invitatie','creez invitatie'],steps:["Deschide Invitați și invitații → Invitație digitală, apoi apasă Creează invitația. Dacă există o ciornă, apasă Continuă configurarea.","La Alege modelul, poți folosi Previzualizează pentru a vedea aspectul modelului. Apasă Alege modelul când ai decis.","Parcurge Despre eveniment și Unde ne întâlnim pentru a verifica numele, data și locațiile.","În Mesajele invitației personalizează textele. Folosește Editare avansată pentru imagini, fonturi, culori și secțiuni.","În Confirmarea invitaților, verifică formularul RSVP. La Verifică și publică, uită-te la invitația completă, apoi apasă Publică invitația în Premium sau Salvează invitația în Free ori Extra.","Pentru distribuirea invitației digitale din Premium, revino la Invitați, deschide meniul cu trei puncte al persoanei și partajează linkul individual."],href:'/dashboard?view=invitations'},
 {title:'Linkul RSVP și confirmările',aliases:['rsvp','formular confirmare','confirma participarea','raspuns invitati','trimit invitatie','invitatie pe mail','link invitatie','cum confirm'],steps:["Adaugă persoana în lista Invitați. Pentru invitația personalizată, publică mai întâi designul din Invitație digitală.","Din meniul cu trei puncte al invitatului alege Trimite formularul RSVP sau Invită, în funcție de pachet.","Partajează linkul individual prin WhatsApp sau email. În Extra, invitatul primește un formular simplu de confirmare.","După ce persoana confirmă sau refuză, verifică statusul online și numărul de persoane în Invitați. Linkul acceptă un singur răspuns."],href:'/dashboard?view=guests'},
 {title:'Reamintiri prin WhatsApp',aliases:['reminder','remindere','reamintiri','reamintire whatsapp','reminder whatsapp','invitat nu a raspuns','invitat nu a confirmat','trimite reminder','whatsup'],steps:["Verifică dacă invitatul are un link individual activ și încă nu a răspuns.","În Invitați, apasă Reamintiri WhatsApp pentru a găsi persoanele eligibile.","Deschide meniul cu trei puncte al invitatului și alege Reamintire WhatsApp.","Poți modifica textul. Apasă Deschide WhatsApp, verifică destinatarul și trimite mesajul. Linkul RSVP se adaugă automat.","Când persoana răspunde, verifică statusul în lista invitaților."],href:'/dashboard?view=guests'},
 {title:'Planul meselor și tipărirea lui',aliases:['planul meselor','asezare la mese','asez invitatii','definesc mese','creeaza mese','export mese','tiparesc mesele','lista meselor'],steps:["Adaugă invitații și verifică numărul de persoane în Invitați.","Deschide Invitați și invitații → Mese. Creează mesele cu denumirile și locurile disponibile. În Free poți adăuga până la trei. Pentru mai multe mese ai nevoie de Extra sau de un pachet superior.","Repartizează invitații la mese și verifică dacă au rămas persoane nealocate.","Apasă Printează / Salvează PDF în Mese pentru plan. Pentru o listă generală ordonată după mese, revino la Invitați și alege Ordinea meselor înainte de tipărire."],href:'/dashboard?view=seating'},
 {title:'Recepția live și afișul QR',aliases:['receptie live','cod qr','afis','afisul','afis qr','afisul cu qr','sevalet','sosiri','cine a ajuns','a1','a2','a3','a4','check in'],steps:["Creează mesele și repartizează invitații înainte de ziua evenimentului.","Deschide Ziua evenimentului → Pagină publică. Configurează mesajul și aspectul, apoi salvează recepția activă.","Mergi la Afiș și QR. Alege un model și verifică previzualizarea pe șevalet. Alege A1, A2, A3 sau A4 înainte de salvarea PDF-ului.","Testează scanarea codului de pe afiș. Invitatul își caută numele și își vede masa.","Urmărește sosirile în Ziua evenimentului → Recepție live."],href:'/dashboard?view=reception'},
 {title:'Evidența darului',aliases:['dar','daruri','numararea darului','numar darul','plicuri','total dar','cadouri bani'],steps:["Deschide Ziua evenimentului → Numărarea darului.","Găsește invitatul sau familia, introdu suma și alege moneda.","Salvează înregistrarea. Verifică totalurile pe monede și corectează sumele în listă dacă este cazul."],href:'/dashboard?view=reception'},
 {title:'Buget și cheltuieli',aliases:['buget','cheltuieli','cheltuiala','avans','scadenta','cat am cheltuit'],steps:["Configurează suma estimată în Setări → Configurarea evenimentului, dacă nu ai stabilit-o deja.","Intră în Buget și furnizori → Buget. Adaugă o cheltuială cu denumirea, suma și celelalte câmpuri relevante.","Urmărește cât ai cheltuit și cât a rămas. Plățile introduse în istoricul furnizorilor apar automat în Buget."],href:'/dashboard?view=budget'},
 {title:'Contracte și furnizori',aliases:['furnizor','furnizori','contract','contracte','document pdf','platesc furnizor','export furnizori'],steps:["Intră în Buget și furnizori → Furnizori → Furnizorii evenimentului. Apasă + Adaugă furnizor.","Completează categoria, contactul, valoarea contractului și scadența. Salvează.","Deschide Plăți pentru a înregistra o tranșă sau Documente PDF pentru contract. Verifică soldul rămas și scadențele.","Folosește Exportă CSV pentru a descărca lista afișată."],href:'/dashboard?view=vendors'},
 {title:'Recomandări Wedly',aliases:['recomandari wedly','director wedly','director furnizori','caut furnizori','caut fotograf','caut dj','oferta furnizor','lista furnizori pe categorii'],steps:["În eveniment, deschide Buget și furnizori → Furnizori, apoi Recomandări Wedly.","Alege categoria sau caută după nume și localitate. Deschide profilul din rezultate și extinde Vezi ofertele.","Contactează furnizorul folosind telefonul, emailul sau site-ul afișat. Dacă ajungeți la un acord, adaugă-l în Furnizorii evenimentului pentru a ține evidența contractului și a plăților."],href:'/dashboard?view=vendors'},
 {title:'Panoul furnizorului',aliases:['cont de furnizor','cont furnizor','panou furnizor','public oferta','actualizez ofertele','profil furnizor'],steps:["Deschide linkul de înscriere primit de la administrator, creează contul și confirmă emailul.","Autentifică-te din pagina obișnuită. În Panou furnizor completează numele, categoria, zona, descrierea și o metodă publică de contact.","În Ofertele mele adaugă titlul, detaliile și prețul sau condițiile. Bifează afișarea în director și salvează.","Poți reveni pentru a actualiza ofertele sau a debifa vizibilitatea și a salva profilul ca schiță."],href:'/furnizori/panou'},
 {title:'Colaboratori și permisiuni',aliases:['colaborator','colaboratori','echipa','permisiuni','adaug partener','invit un prieten','acces la eveniment'],steps:["Deschide Setări → Echipa și accesul ca organizator.","Introdu adresa de email a persoanei și alege ce module poate vedea sau modifica. Trimite invitația din panou.","După acceptare, verifică dacă persoana apare în echipă. Poți ajusta permisiunile sau revoca accesul de aici."],href:'/team'},
 {title:'Notificările Wedly',aliases:['notificari','push','alerte','rezumat zilnic','interval de liniste','notificare telefon'],steps:["Deschide Setări → Notificări push pe dispozitivul pe care vrei să primești alerte.","Activează notificările și acordă permisiunea browserului când apare solicitarea.","Bifează tipurile de alerte, configurează intervalul de liniște și salvează. Rezumatul zilnic apare dacă este disponibil în pachet."],href:'/dashboard?view=notifications'},
 {title:'Autentificare și recuperarea parolei',aliases:['parola','logare','autentificare','email de confirmare','cont blocat','resetare parola'],steps:["Intră în Autentificare. Folosește emailul și parola sau conectarea cu Google.","Dacă ai uitat parola, apasă Ai uitat parola?, introdu emailul și trimite cererea. Verifică și Spam.","Deschide linkul primit, alege o parolă nouă și revino la Autentificare. Pentru un cont nou, confirmă mai întâi adresa de email."],href:'/login'},
 {title:'Schimbarea sau ștergerea evenimentului',aliases:['schimb eveniment','schimb un eveniment','selectez eveniment','sterg eveniment','sterg un eveniment','sterg nunta','sterg botez'],steps:["Intră în Evenimentele mele direct sau din Setări.","Pentru a trece la alt eveniment, apasă Deschide în dreptul lui și verifică numele din panou.","Pentru ștergere, exportă înainte ce vrei să păstrezi. Ca organizator, apasă Șterge și urmează confirmarea din fereastră."],href:'/events'},
 {title:'Pachetul evenimentului și upgrade',aliases:['pachete','pachet','upgrade','premium','extra','combo','abonament','pret pachet','free'],steps:["Din Setări, deschide Pachetul evenimentului. Poți ajunge acolo și din mesajul de upgrade afișat într-un modul blocat.","Compară funcțiile și prețurile. Cardurile arată ce preia fiecare pachet și ce funcții adaugă.","Ca organizator, selectează un pachet superior disponibil pentru alegere. Redeschide modulul după actualizarea pachetului."],href:'/pachete'},
];

export const starterQuestions=['Cum schimb modelul invitației digitale?','Cum trimit un reminder pe WhatsApp?','Cum fac afișul cu QR?','Ce include WEDLY Extra?'];
export const normalizeHelp=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const contains=(text:string,term:string)=>(' '+text+' ').includes(' '+term+' ');

// Canonicalize common inflections and synonyms before matching Romanian questions.
const helpWords:Record<string,string>={
 schimb:'schimb',schimba:'schimb',schimbarea:'schimb',inlocuiesc:'schimb',inlocuire:'schimb',
 modific:'schimb',modifica:'schimb',editez:'schimb',
 modelul:'model',modele:'model',modelele:'model',sablon:'model',sablonul:'model',template:'model',templateul:'model',designul:'model',
 invitatia:'invitatie',invitatiei:'invitatie',invitatii:'invitatie',invitatiile:'invitatie',
 digitale:'digitala',digital:'digitala',evenimentul:'eveniment',evenimente:'eveniment',
 afisul:'afis',afise:'afis',meselor:'mese',mesele:'mese',reamintesc:'reamintire',reminder:'reamintire',remindere:'reamintire',reamintiri:'reamintire',
 nasii:'nasi',nasilor:'nasi',nasilui:'nas',nasei:'nasa',
 whatsup:'whatsapp',whatsap:'whatsapp',schimbatul:'schimb',
};
const ignoredWords=new Set(['a','al','ale','cu','de','din','in','la','o','pe','pentru','si','un']);
function keywords(value:string){
 return normalizeHelp(value).split(' ').filter(word=>word&&!ignoredWords.has(word)).map(word=>helpWords[word]||word);
}

export function findGuides(question:string){
 const text=keywords(question).join(' ');
 if(!text)return [];
 const words=new Set(text.split(' '));
 const ranked=guides.map(guide=>({
  guide,
  score:Math.max(...[guide.title,...guide.aliases].map(alias=>{
   const terms=keywords(alias);
   if(!terms.length)return 0;
   if(text===terms.join(' '))return terms.length*terms.length*5;
   if(contains(text,terms.join(' ')))return terms.length*terms.length*4;
   if(terms.length>=2&&terms.every(word=>words.has(word)))return terms.length*terms.length*2;
   return 0;
  })),
 })).filter(item=>item.score>0).sort((a,b)=>b.score-a.score);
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
