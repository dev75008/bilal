import React,{useState,useRef} from 'react';
import {storeLayouts,createStoreProject} from './store217.js';
import {PlanCanvas} from './PlanCanvas.jsx';
const zones=[['08',1,12,20,40,65],['01',2,55,18,24,34],['07',2,79,18,16,34],['04',2,8,15,40,32],['15',2,8,55,30,30],['11',2,40,55,23,30],['23',2,65,55,30,30]];
export function Store217({onOpen}){
 const [expanded,setExpanded]=useState(false),[floor,setFloor]=useState(0),[yaw,setYaw]=useState(-.55),[selected,setSelected]=useState(null),[variant,setVariant]=useState(0);
 const drag=useRef(null);
 const layouts=storeLayouts.filter(l=>l.code===selected),layout=layouts[variant]||layouts[0];
 const [preview,setPreview]=useState(null);
 const choose=(code,v=0)=>{setSelected(code);setVariant(v);setPreview(createStoreProject(storeLayouts.filter(l=>l.code===code)[v]));};
 const project=(x,z,h)=>[320+(x-50)*Math.cos(yaw)*3-(z-50)*Math.sin(yaw)*3,220+((x-50)*Math.sin(yaw)+(z-50)*Math.cos(yaw))*1.5-h];
 const poly=(pts,h)=>pts.map(([x,z])=>project(x,z,h).join(',')).join(' ');
 const levels=floor?[floor]:[1,2];
 return <section className="home-start" style={{marginTop:20,display:'block',padding:24}} aria-label="Magasin 217">
 <h2>PRIMARK 217 — SAINT ÉTIENNE</h2><p>Implantations historiques · reconstruction indicative, non relevé architectural.</p>
 <button className="demo-action" onClick={()=>setExpanded(!expanded)}>{expanded?'Fermer le magasin':'Explorer le magasin'}</button>
 {expanded&&<div style={{marginTop:20}}>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{[0,1,2].map(n=><button key={n} aria-pressed={floor===n} onClick={()=>setFloor(n)}>{n===0?'Tous les niveaux':n===1?'1er étage':'2e étage'}</button>)}<button onClick={()=>setYaw(y=>y+.4)}>Tourner ↻</button></div>
 <svg viewBox="0 0 640 440" style={{width:'100%',maxHeight:420,touchAction:'none',background:'#eef5f8',borderRadius:12,marginTop:12}} onPointerDown={e=>{drag.current={x:e.clientX,yaw};}} onPointerMove={e=>{if(drag.current&&Math.abs(e.clientX-drag.current.x)>5)setYaw(drag.current.yaw+(e.clientX-drag.current.x)*.012);}} onPointerUp={()=>drag.current=null} onPointerLeave={()=>drag.current=null}>
 {levels.map(n=>{const h=floor?0:(n-1)*115;return <g key={n}><polygon points={poly([[0,0],[90,0],[100,15],[100,100],[20,100],[0,80]],h)} fill="#d4e4eb" stroke="#688897" strokeWidth="2"/>{zones.filter(z=>z[1]===n).map(([code,_,x,z,w,d])=>{const [cx,cy]=project(x+w/2,z+d/2,h+6);return <g key={code} role="button" tabIndex={0} aria-label={'Département '+Number(code)} onClick={()=>choose(code)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(code);}}} style={{cursor:'pointer'}}><polygon points={poly([[x,z],[x+w,z],[x+w,z+d],[x,z+d]],h+4)} fill={selected===code?'#087d86':'#89bfc9'} stroke="#fff" strokeWidth="2"/><text x={cx} y={cy} textAnchor="middle" fill="#102c3c" fontWeight="bold" fontSize="16">D{Number(code)}</text></g>})}<text x="15" y={n===1?390:40} fill="#345">Étage {n}</text></g>})}
 </svg><p>Maquette volumétrique de navigation : contours et zones provisoires, non à l’échelle.</p>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{zones.filter(z=>!floor||z[1]===floor).map(([code])=><button key={code} aria-pressed={selected===code} onClick={()=>choose(code)}>D{Number(code)}</button>)}</div>
 {layout&&preview&&<div style={{marginTop:20}}><h3>D{Number(selected)} — Implantation historique</h3><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{layouts.map((l,i)=><button key={l.variant} aria-pressed={variant===i} onClick={()=>choose(selected,i)}>{l.variant}</button>)}</div><div style={{height:320,marginTop:12}}><PlanCanvas project={preview} view="3" step={1} orbitOnly/></div><p>{preview.items.length} mobiliers interprétés · dimensions estimées · Kimball non renseignés.</p><button className="primary" onClick={()=>onOpen(createStoreProject(layout))}>Ouvrir dans l’atelier Footplan</button></div>}
 </div>}</section>;
}
