# Activează pachetele pentru evenimente

În Supabase aplică migrarea `20261203143000_event_plan_selection.sql` după `20261203123000_paid_packages_infrastructure.sql`. Prima are nevoie și de scripturile de creare a evenimentului cu familie, RSVP, jurnal de activitate, recepție și preferințe push. Acestea sunt folosite deja de aplicație.

Din **Administrator → Abonamente**, setează prețul de **0 lei** la fiecare pachet pe care vrei să-l poată alege clientul și bifează modulele. Migrarea face vizibile pachetele Free, Plus și Premium. Prețurile configurate sunt păstrate. Pachetele cu preț pozitiv apar în catalog, iar alegerea lor se va putea activa odată cu checkout-ul. Pentru un catalog cu trei pachete, păstrează vizibile cele trei pachete standard.

Alegerea de la înregistrare este o preferință. Pachetul se salvează la crearea evenimentului într-o tranzacție. Un organizator poate alege la 0 lei un pachet superior care include funcțiile actuale. Un colaborator vede pachetele, iar schimbarea este autorizată doar pentru organizator.

Pentru opțiuni coerente în aplicație, activează **Invitați** împreună cu **RSVP**, **Partajare invitații**, **Planul meselor** și **Recepție digitală**. Activează **Invitații digitale** și **RSVP** pentru linkurile partajabile, **Recepție digitală** pentru evidența darului și **Notificări push** pentru rezumatul zilnic. Pentru pachetele deja alese la 0 lei, modificările modulelor din catalog intră în vigoare la următoarea încărcare a pachetului.

Evenimentele cu acces de lansare sau plăți istorice își păstrează accesul. Testează cu un cont și un eveniment noi. Verifică alegerea pachetului, deschiderea unui modul blocat, upgrade-ul și accesul după reîncărcare. Plățile rămân dezactivate.
