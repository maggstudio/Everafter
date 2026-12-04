import {NextResponse} from 'next/server';

export const runtime='nodejs';

// Checkout stays disabled until a payment processor is connected.
// Do not retain unreachable Stripe code: TypeScript still checks it during builds.
export async function POST(){
 return NextResponse.json({error:'Plățile sunt momentan dezactivate.'},{status:403});
}
