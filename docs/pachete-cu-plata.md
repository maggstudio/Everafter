# Infrastructura pachetelor cu plată Wedly

Configurația pornește de la o **plată unică per eveniment**, cu un singur pachet cumpărat activ. Catalogul din Administrare este sursa numelui, prețului și funcțiilor. Comanda salvează o copie a acestor valori și a reducerii, în lei calculați în bani întregi. Schimbările ulterioare ale catalogului se aplică noilor comenzi. Stripe și NETOPIA sunt căi alternative pentru aceeași comandă internă.

## Instalare în Supabase

Aplică în mediul de test, în ordine, scripturile care lipsesc: `platform_admin.sql`, `plan_catalog_editor.sql`, `launch_entitlements.sql`, migrarea `20261201120000_platform_discount_codes.sql` și migrarea `20261203123000_paid_packages_infrastructure.sql`. Fundația Stripe existentă, `20261121130000_stripe_billing_foundation.sql`, trebuie să fie aplicată. Migrarea nu închide lansarea gratuită și nu schimbă accesul curent.

În **Administrator → Abonamente**, configurează prețul și modulele, apoi include pachetul în catalogul de plată. Codurile active din **Coduri de reducere** sunt validate în baza de date la crearea comenzii. O reducere de 100% acordă acces printr-o comandă internă cu total zero. Pentru această comandă nu se creează o sarcină de facturare. Confirmă tratamentul contabil înainte de lansare.

## Activarea checkout-ului

1. Implementează ruta de checkout. Păstrează un comutator server-side, dezactivat implicit. Citește catalogul de plată cu `wedly_list_sellable_plans`. Validează sesiunea Supabase și verifică datele de facturare înainte să apelezi, ca service role, `wedly_prepare_payment_order`. Trimite ID-ul utilizatorului din sesiunea verificată și o cheie UUID de idempotență stabilă pentru încercarea curentă. Introdu doar datele strict necesare facturării. Nu introduce date de card.
2. Pentru o comandă cu total zero, răspunde cu accesul confirmat intern. Pentru un total pozitiv, creează checkout cu suma, moneda și ID-ul comenzii din răspunsul SQL. Refolosește referința furnizorului la reluare. În Stripe folosește ID-ul comenzii drept cheie de idempotență și setează `metadata.wedly_order_id` și `client_reference_id` la acel ID. Leagă referința folosind `wedly_bind_payment_checkout` înainte să returnezi URL-ul către client. Dacă o cerere către procesator expiră, reconciliază încercarea după ID-ul comenzii înainte de a crea alta.
3. Pentru Stripe, webhookul existent verifică semnătura și înregistrează comenzile noi care au `metadata.wedly_order_id`. Pentru NETOPIA, adaugă endpointul de confirmare și verificarea impusă de API-ul contractat. Apelează `wedly_settle_payment_order` numai pentru o plată finală confirmată, cu ID-ul comenzii, ID-urile de checkout și de plată, suma exactă și moneda. Pagina de întoarcere poate afișa starea, accesul se acordă după confirmarea verificată.
4. Adaugă notificările de expirare și rambursare. `wedly_close_payment_order` acceptă anulare sau rambursare integrală după confirmarea furnizorului. Anularea fără referință este rezervată cazurilor în care s-a stabilit că procesatorul nu a creat checkout. Rambursările parțiale, schimbarea pachetului și corecțiile fiscale necesită reguli dedicate.
5. Leagă `wedly_event_package_access` de verificările server-side pentru modulele cu plată, pe fiecare intrare relevantă. Rezultatul distinge evenimentele gratuite de lansare, comenzile noi plătite și plățile Stripe vechi. Verifică și politicile Supabase pentru accesul direct la date. Închide lansarea numai după testarea acestor verificări, păstrând drepturile deja acordate.

## Facturare prin FGO

O plată confirmată adaugă automat o sarcină de facturare în aceeași tranzacție. Configurează un worker server-side care apelează `wedly_claim_invoice_jobs`, citește datele comenzii cu service role și emite factura prin FGO. Folosește ID-ul comenzii ca referință de reconciliere în FGO, acolo unde API-ul permite. Salvează referința facturii prin `wedly_resolve_invoice_job`. La un rezultat ambiguu, salvează un cod de eroare fără date personale și verifică în FGO dacă factura există înainte de orice reîncercare. O sarcină rămasă în procesare după întreruperea workerului necesită reconciliere.

Configurează seria, datele firmei, cotele TVA, emiterea documentelor de corecție și politica de păstrare cu contabilul. Datele operaționale Wedly ale unei comenzi se șterg odată cu evenimentul. Evidența fiscală trebuie păstrată conform politicii aplicabile în sistemul de facturare. Cheile Stripe, NETOPIA și FGO se configurează exclusiv pe server.

## Verificări înainte de lansare

- În sandbox, verifică plata reușită și respinsă, dublarea callbackului, suma greșită, codul expirat prin dezactivare, reducerea de 100% și rambursarea.
- Verifică faptul că un colaborator nu poate porni o plată și că un utilizator din alt eveniment nu poate citi starea pachetului.
- Simulează o întrerupere după emiterea facturii în FGO și reconciliază după referință fără o nouă emitere.
