'use client';
import Link from 'next/link';

export type SignupChoices={adult:boolean;legal:boolean;promotions:boolean};
export const initialSignupChoices:SignupChoices={adult:false,legal:false,promotions:false};
export const requiredSignupChoices=(choices:SignupChoices)=>choices.adult&&choices.legal;

export function signupConsentMetadata(choices:SignupChoices){
 const timestamp=new Date().toISOString();
 return {
  age_18_confirmed:choices.adult,
  privacy_policy_acknowledged:choices.legal,
  wedly_promotional_communications:choices.promotions,
  wedly_promotional_communications_at:choices.promotions?timestamp:null,
  terms_version:'2026-11-24-v1.1',
  terms_accepted_at:timestamp,
 };
}

export default function SignupConsents({value,onChange}:{value:SignupChoices;onChange:(choices:SignupChoices)=>void}){
 return <div>
  <label className="password-visibility"><input type="checkbox" required checked={value.adult} onChange={event=>onChange({...value,adult:event.target.checked})}/><span>Confirm că am cel puțin 18 ani.</span></label>
  <label className="password-visibility"><input type="checkbox" required checked={value.legal} onChange={event=>onChange({...value,legal:event.target.checked})}/><span>Accept <Link href="/termeni" target="_blank" rel="noopener noreferrer">Termenii și condițiile</Link> și confirm că am citit <Link href="/confidentialitate" target="_blank" rel="noopener noreferrer">Politica de confidențialitate</Link>.</span></label>
  <label className="password-visibility"><input type="checkbox" checked={value.promotions} onChange={event=>onChange({...value,promotions:event.target.checked})}/><span>Doresc să primesc prin email comunicări promoționale de la WEDLY (opțional).</span></label>
 </div>;
}
