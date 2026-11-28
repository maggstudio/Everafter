import Link from 'next/link';

export default function Preview(){
 return <main className="shell narrow">
  <h1>Previzualizare invitație</h1>
  <p>Deschide invitația din configurator pentru a vedea modelul sau modificările tale.</p>
  <Link className="button" href="/dashboard?view=invitations">Deschide configuratorul</Link>
 </main>
}
