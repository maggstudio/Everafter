'use client';

import {useLayoutEffect,useRef} from 'react';
import {ArrowLeft} from 'lucide-react';
import type {StudioDocument} from '../../lib/invitation-studio';
import InvitationRenderer,{type StudioContext} from './InvitationRenderer';
import {InvitationRsvpDemo} from './InvitationRsvpFields';
import InvitationPhotoCredits from './InvitationPhotoCredits';
import {rsvpTheme} from './rsvpTheme';

export default function InvitationPreviewDialog({doc,context,sample,onClose}:{
 doc:StudioDocument;
 context:StudioContext;
 sample?:boolean;
 onClose:()=>void;
}){
 const dialogRef=useRef<HTMLDialogElement>(null);
 useLayoutEffect(()=>{
  const dialog=dialogRef.current;
  if(dialog&&!dialog.open)dialog.showModal();
 },[]);

 return <dialog ref={dialogRef} aria-label="Previzualizare invitație" onClose={onClose}
  style={{width:'100%',maxWidth:'none',height:'100dvh',maxHeight:'none',inset:0,margin:0,padding:0,border:0,overflow:'auto',scrollPaddingTop:72,background:'var(--paper, #fff)'}}>
  <header style={{position:'sticky',top:0,zIndex:10,padding:'10px 16px',background:'var(--lux-card, #fff)',borderBottom:'1px solid var(--line, #ddd)'}}>
   <button type="button" className="button secondary" autoFocus onClick={()=>dialogRef.current?.close()}>
    <ArrowLeft size={16} aria-hidden="true"/> Înapoi la configurator
   </button>
   {sample&&<span className="hint" style={{display:'inline-block',margin:'4px 12px'}}>Model demonstrativ · date fictive</span>}
  </header>
  <div className="studio-public-site" onClick={event=>{
   if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!(event.target instanceof Element))return;
   const anchor=event.target.closest<HTMLAnchorElement>('a[href^="#"]');
   const id=anchor?.getAttribute('href')?.slice(1);
   if(!id)return;
   const section=event.currentTarget.querySelector('#'+CSS.escape(id));
   if(!section)return;
   event.preventDefault();
   section.scrollIntoView();
  }}>
   <InvitationRenderer document={doc} context={context}/>
   {doc.rsvp?.enabled!==false&&<section id="confirmare" {...rsvpTheme(doc)}>
    <h1>{doc.rsvp?.title||'Confirmă participarea'}</h1>
    <p>{doc.rsvp?.description||'Te așteptăm cu drag!'}</p>
    <InvitationRsvpDemo config={doc.rsvp}/>
   </section>}
   <InvitationPhotoCredits document={doc}/>
  </div>
 </dialog>
}
