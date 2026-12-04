'use client';
import {useRef,useState,type PointerEvent,type KeyboardEvent} from 'react';
import {Grip,Move,SquareDashed} from 'lucide-react';
import {useStore} from '../../lib/store';
import type {SeatingTable} from '../../lib/demo';
import styles from './seating.module.css';

type Position={x:number;y:number};
type Drag={id:string;pointer:number;startX:number;startY:number;origin:Position;position:Position;moved:boolean};
const clamp=(value:number)=>Math.min(100,Math.max(0,value));
const round=(value:number)=>Math.round(clamp(value)*10)/10;
const layer=(table:SeatingTable)=>Number.isFinite(table.layer)?table.layer??0:0;
const tablePosition=(table:SeatingTable,index:number,rows:number):Position=>({
 x:Number.isFinite(table.x)?clamp(table.x!):8+(index%3)*42,
 y:Number.isFinite(table.y)?clamp(table.y!):((Math.floor(index/3)+0.5)/rows)*100,
});

export default function RoomPlan(){
 const {data,setData,can}=useStore();
 const tables=data.wedding.seatingTables||[];
 const [selected,setSelected]=useState<string|null>(null);
 const [moving,setMoving]=useState<{id:string;position:Position}|null>(null);
 const [message,setMessage]=useState('');
 const plane=useRef<HTMLDivElement>(null);
 const drag=useRef<Drag|null>(null);
 const writable=can('wedding','write');
 const guestCounts=new Map(data.guests.map(guest=>[guest.id,Number.isInteger(guest.partySize)&&guest.partySize!>0?guest.partySize!:1]));
 const current=tables.find(table=>table.id===selected);
 const rows=Math.max(2,Math.ceil(tables.length/3));
 const topLayer=Math.max(0,...tables.map(layer));

 function positionTable(id:string,position:Position){
  if(!writable)return;
  setData(data=>{
   const live=data.wedding.seatingTables||[];
   const front=Math.max(0,...live.map(layer))+1;
   return {...data,wedding:{...data.wedding,seatingTables:live.map(table=>table.id===id?{
    ...table,x:round(position.x),y:round(position.y),layer:front,
   }:table)}};
  });
  setMessage('Poziția mesei a fost actualizată.');
 }

 function pointerDown(event:PointerEvent<HTMLButtonElement>,id:string,origin:Position){
  if(!writable||!event.isPrimary||event.button!==0||drag.current)return;
  event.currentTarget.setPointerCapture(event.pointerId);
  drag.current={id,pointer:event.pointerId,startX:event.clientX,startY:event.clientY,origin,position:origin,moved:false};
  setSelected(id);setMessage('');
 }

 function pointerMove(event:PointerEvent<HTMLButtonElement>){
  const active=drag.current;
  const rect=plane.current?.getBoundingClientRect();
  if(!active||active.pointer!==event.pointerId||!rect?.width||!rect.height)return;
  const dx=event.clientX-active.startX,dy=event.clientY-active.startY;
  if(!active.moved&&Math.hypot(dx,dy)<4)return;
  active.moved=true;
  active.position={x:clamp(active.origin.x+dx/rect.width*100),y:clamp(active.origin.y+dy/rect.height*100)};
  setMoving({id:active.id,position:active.position});
 }

 function finishDrag(event:PointerEvent<HTMLButtonElement>,commit:boolean){
  if(!drag.current||drag.current.pointer!==event.pointerId)return;
  if(commit)pointerMove(event);
  const {id,moved,position}=drag.current;
  drag.current=null;
  setMoving(null);
  if(commit&&moved)positionTable(id,position);
 }

 function keyboardMove(event:KeyboardEvent<HTMLButtonElement>,id:string,position:Position){
  const shifts:Record<string,[number,number]>={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};
  const shift=shifts[event.key];
  if(!shift||!writable)return;
  event.preventDefault();
  setSelected(id);
  positionTable(id,{x:position.x+shift[0],y:position.y+shift[1]});
 }

 return <section className={styles.plan}>
  <header className={styles.planHeader}>
   <div><h3>Planul sălii</h3><p>{writable?'Trage mesele cu degetul sau cu mouse-ul pentru a le muta.':'Vezi pozițiile meselor în sală.'}</p></div>
   <span className="pill">{tables.length} {tables.length===1?'masă':'mese'}</span>
  </header>
  {tables.length>0?<><div className={styles.boardScroll}>
   <div className={styles.board} style={{minHeight:Math.max(310,rows*88+80)}} role="group" aria-label="Schița sălii">
    <div className={styles.stage}><SquareDashed size={16} aria-hidden="true"/> Ring / scenă</div>
    <div className={styles.plane} ref={plane}>{tables.map((table,index)=>{
     const position=moving?.id===table.id?moving.position:tablePosition(table,index,rows);
     const used=table.guestIds.reduce((sum,id)=>sum+(guestCounts.get(id)||0),0);
     return <button type="button" key={table.id} className={styles.node} data-shape={table.shape||'round'} data-writable={writable}
      data-moving={moving?.id===table.id} style={{left:position.x+'%',top:position.y+'%',zIndex:selected===table.id?topLayer+1:layer(table)}}
      aria-pressed={selected===table.id} aria-label={table.name+', '+used+' din '+table.capacity+' locuri'}
      onClick={()=>setSelected(table.id)} onPointerDown={event=>pointerDown(event,table.id,position)} onPointerMove={pointerMove}
      onPointerUp={event=>finishDrag(event,true)} onPointerCancel={event=>finishDrag(event,false)} onLostPointerCapture={event=>finishDrag(event,false)}
      onKeyDown={event=>keyboardMove(event,table.id,position)}>
      {writable&&<Grip size={13} aria-hidden="true"/>}<strong>{table.name}</strong><small>{used}/{table.capacity}</small>
     </button>;
    })}</div>
   </div>
  </div>
  <div className={styles.planControls}>
   <label>Masă selectată<select value={current?.id||''} onChange={event=>{setSelected(event.target.value||null);setMessage('');}}>
    <option value="">Alege masa</option>{tables.map(table=><option key={table.id} value={table.id}>{table.name}</option>)}
   </select></label>
   {current&&writable&&<label>Formă<select value={current.shape||'round'} onChange={event=>{
    const shape=event.target.value as SeatingTable['shape'];
    setData(data=>({...data,wedding:{...data.wedding,seatingTables:(data.wedding.seatingTables||[]).map(table=>table.id===current.id?{...table,shape}:table)}}));
   }}><option value="round">Rotundă</option><option value="rect">Dreptunghiulară</option></select></label>}
  </div>
  {writable&&<p className="hint"><Move size={14} aria-hidden="true"/> Poți suprapune mesele. Alege-le din selector pentru a aduce una în față.</p>}
  {message&&<p role="status" className="hint">{message}</p>}
  </>:<p>Adaugă prima masă pentru a o vedea în schiță.</p>}
 </section>;
}
