# Pachetul Combo

Aplică `20261203153000_combo_plan.sql` după migrarea pentru selecția pachetelor. Combo apare la 249 lei și include modulele Premium pentru o nuntă și un botez.

La integrarea checkout-ului, pornește comanda pe unul dintre cele două evenimente și folosește fluxul comun Stripe sau NETOPIA. După confirmare, interfața organizatorului trebuie să trimită ID-ul comenzii plătite și ID-ul celui de-al doilea eveniment către `wedly_claim_combo_event`. Baza de date verifică faptul că utilizatorul organizează ambele evenimente și că al doilea este de tipul complementar. Dacă plata este rambursată, evenimentul asociat revine la drepturile sale anterioare. Al doilea eveniment folosește aceeași comandă și aceeași factură.

Prețul Combo trebuie să rămână pozitiv. Checkout-ul și interfața de asociere a celui de-al doilea eveniment se conectează la activarea plăților.
