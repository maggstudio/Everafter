import type {StudioDocument} from '../../lib/invitation-studio';
import {baptismModels,baptismStoryPhoto} from '../../lib/baptism-models';

export default function InvitationPhotoCredits({document}:{document:StudioDocument}){
 const visible=document.blocks.filter(b=>!b.hidden&&b.photoMode!=='none'&&(b.kind!=='rsvp'||document.rsvp?.enabled!==false));
 const authors=Array.from(new Map(visible.flatMap(b=>b.onlinePhotos||[]).map(p=>[p.profile,p])).values());
 const stockIds=new Set(visible.filter(b=>!b.photos?.length&&!b.onlinePhotos?.length).flatMap(b=>b.demoPhotos||[]));
 const stock=[...baptismModels,baptismStoryPhoto].filter(model=>stockIds.has(model.id));
 if(!authors.length&&!stock.length)return null;
 return <aside className="studio-credits-footer" aria-label="Credite fotografii">
  {authors.length>0&&<div><span>Fotografii: </span>{authors.map((p,i)=><span key={p.profile}>{i>0?' · ':''}<a href={p.profile} target="_blank" rel="noopener noreferrer">{p.author}</a></span>)}<span> / <a href="https://unsplash.com/?utm_source=wedly&utm_medium=referral" target="_blank" rel="noopener noreferrer">Unsplash</a></span></div>}
  {stock.length>0&&<div>Fotografii de prezentare: {stock.map((model,i)=><span key={model.id}>{i>0?' · ':''}<a href={'https://www.pexels.com/photo/'+model.sourceId+'/'} target="_blank" rel="noopener noreferrer">Pexels{stock.length>1?' '+(i+1):''}</a></span>)}</div>}
 </aside>
}
