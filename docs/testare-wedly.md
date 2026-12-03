# Testarea Wedly

## Verificări automate

Cu Node.js 22, rulează `npm install`, `npx playwright install chromium`, `npm run build` și `npm run test:e2e`. Testele pornesc aplicația local la portul 3100 și verifică fluxurile publice pe desktop și într-un profil Pixel 7. Verificarea catalogului parcurge datele de demonstrație și verifică imaginile folosite de invitații și afișe.

În GitHub Actions, fluxul **Verificări Wedly** rulează pe pull request și la publicarea pe main. Raportul HTML apare la **Artifacts → raport-wedly-playwright**, cu informații de diagnostic pentru verificările publice.

## Teste autentificate într-un mediu dedicat

1. Configurează un preview Vercel conectat la un proiect Supabase de test, cu schema, funcțiile și politicile de acces folosite de aplicație. Configurează redirecționările Supabase Auth pentru domeniul de test și folosește un cont dedicat care a parcurs configurarea inițială.
2. În contul dedicat creează două evenimente fictive. Activează pagina publică pentru fiecare, ca să existe un cod QR pentru afiș.
3. În GitHub, configurează mediul **wedly-test**. Adaugă variabilele `WEDLY_STAGING_URL`, `WEDLY_TEST_WEDDING` și `WEDLY_TEST_BAPTISM`. Ultimele două sunt numele exacte afișate în lista de evenimente. Adaugă acreditările contului ca secretele `WEDLY_TEST_EMAIL` și `WEDLY_TEST_PASSWORD`.
4. Din **Actions → Verificări Wedly → Run workflow**, bifează rularea autentificată. Testele deschid cele două evenimente existente și verifică editorul de afiș, cele patru formate și codul QR. Pentru contul autentificat nu se păstrează capturi sau trasee.

## Prima rundă pe dispozitive reale

- Pentru fiecare eveniment, alege o invitație, previzualizeaz-o pe desktop și Android, apoi deschide linkul individual într-o fereastră privată. Trimite un RSVP de confirmare și unul de refuz și verifică lista organizatorului.
- Așază invitatul confirmat la masă. Verifică lista alfabetică și exportul pe mese.
- Salvează un afiș în fiecare format. Verifică dimensiunea paginii, imaginea pe întreaga pagină și lizibilitatea. Scanează codul din PDF pe un al doilea telefon, verifică masa afișată și sosirea în recepția live.
- Verifică notele și totalurile registrului de daruri folosind sume fictive.
- Verifică mesajul WhatsApp cu un destinatar dedicat și notificările pe Android cu PWA instalată.
