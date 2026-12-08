import React,{useState,useRef} from 'react';
import {storeLayouts,createStoreProject} from './store217.js';
import {PlanCanvas} from './PlanCanvas.jsx';
// Photo-derived architectural motifs, not surveyed positions. Floors are deliberately separated.
const outlines={1:[[0,0],[90,0],[100,15],[100,100],[25,100],[0,78]],2:[[0,0],[100,0],[100,100],[0,100]]};
const structures={1:{stairs:[[42,3,28,12]],lifts:[[38,22,9,10],[49,22,9,10]],pillars:[[18,40],[38,55],[68,42]]},2:{stairs:[[36,40,35,12]],lifts:[[43,54,9,10],[54,54,9,10]],pillars:[[18,28],[35,28],[75,28],[85,65]],spiral:[8,18]}};
const zones=[['08',1,12,20,40,65],['01',2,55,18,24,34],['07',2,79,18,16,34],['04',2,8,15,40,32],['15',2,8,55,30,30],['11',2,40,55,23,30],['23',2,65,55,30,30]];
export function Store217({onOpen}){
 const [expanded,setExpanded]=useState(false),[floor,setFloor]=useState(0),[yaw,setYaw]=useState(-.55),[selected,setSelected]=useState(null),[variant,setVariant]=useState(0);
 const drag=useRef(null), moved=useRef(false);
 const layouts=storeLayouts.filter(l=>l.code===selected),layout=layouts[variant]||layouts[0];
 const [preview,setPreview]=useState(null);
 const choose=(code,v=0)=>{setSelected(code);setVariant(v);setPreview(createStoreProject(storeLayouts.filter(l=>l.code===code)[v]));};
 const project=(x,z,h)=>[320+(x-50)*Math.cos(yaw)*3-(z-50)*Math.sin(yaw)*3,255+((x-50)*Math.sin(yaw)+(z-50)*Math.cos(yaw))*1.5-h];
 const poly=(pts,h)=>pts.map(([x,z])=>project(x,z,h).join(',')).join(' ');
 const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
 const solid=(x,z,w,d,h,height,color,key)=>{const pts=rect(x,z,w,d);const faces=pts.map((p,i)=>{const q=pts[(i+1)%4];return {p,q,depth:(p[0]+q[0])*Math.sin(yaw)+(p[1]+q[1])*Math.cos(yaw)};}).sort((a,b)=>a.depth-b.depth);return <g key={key} pointerEvents="none">{faces.map(({p,q},i)=><polygon key={i} points={[project(...p,h),project(...q,h),project(...q,h+height),project(...p,h+height)].map(p=>p.join(',')).join(' ')} fill={color} stroke="#607986" strokeWidth=".6"/>)}<polygon points={poly(pts,h+height)} fill={color} stroke="#607986" strokeWidth=".6"/></g>;};
 const levels=floor?[floor]:[1,2];
 return <section className="home-start" style={{marginTop:20,display:'block',padding:24}} aria-label="Magasin 217">
 <h2>PRIMARK 217 — SAINT ÉTIENNE</h2><p>Implantations historiques · reconstruction indicative, non relevé architectural.</p>
 <button className="demo-action" onClick={()=>setExpanded(!expanded)}>{expanded?'Fermer le magasin':'Explorer le magasin'}</button>
 {expanded&&<div style={{marginTop:20}}>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{[0,1,2].map(n=><button key={n} aria-pressed={floor===n} onClick={()=>{setFloor(n);if(n&&selected&&zones.find(z=>z[0]===selected)?.[1]!==n){setSelected(null);setPreview(null);}}}>{n===0?'Tous les niveaux':n===1?'1er étage':'2e étage'}</button>)}<button onClick={()=>setYaw(y=>y+.4)}>Tourner ↻</button><button onClick={()=>setYaw(-.55)}>Recentrer</button></div>
 <svg viewBox="0 0 640 460" style={{width:'100%',maxHeight:420,touchAction:'none',background:'#eef5f8',borderRadius:12,marginTop:12}} onPointerDown={e=>{moved.current=false;drag.current={x:e.clientX,yaw};}} onPointerMove={e=>{if(drag.current&&Math.abs(e.clientX-drag.current.x)>5){moved.current=true;setYaw(drag.current.yaw+(e.clientX-drag.current.x)*.012);}}} onPointerUp={()=>drag.current=null} onPointerLeave={()=>drag.current=null}>
 {levels.map(n=>{const h=floor?0:(n-1)*115;return <g key={n}><polygon points={poly(outlines[n],h)} fill="#d4e4eb" stroke="#688897" strokeWidth="2"/>{zones.filter(z=>z[1]===n).map(([code,_,x,z,w,d])=>{const [cx,cy]=project(x+w/2,z+d/2,h+6);const fixtures=storeLayouts.find(l=>l.code===code)?.rows||[];return <g key={code} role="button" tabIndex={0} aria-label={'Département '+Number(code)} onClick={()=>{if(!moved.current)choose(code);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(code);}}} style={{cursor:'pointer'}}><polygon points={poly([[x,z],[x+w,z],[x+w,z+d],[x,z+d]],h+4)} fill={selected===code?'#087d86':'#89bfc9'} stroke="#fff" strokeWidth="2"/>{fixtures.map(([type,name,section,u,v,r],i)=>{const a=x+2+u/100*(w-4),b=z+2+v/100*(d-4);return solid(a,b,Math.min(w/8,2.4),Math.min(d/9,1.8),h+4,3,'#dbe7eb','fixture'+i);})}<text x={cx} y={cy} textAnchor="middle" fill="#102c3c" stroke="#eaf5f8" strokeWidth="3" paintOrder="stroke" fontWeight="bold" fontSize="16">D{Number(code)}</text></g>})}{outlines[n].map((p,i)=>{const q=outlines[n][(i+1)%outlines[n].length];return <polygon key={'wall'+i} pointerEvents="none" points={[project(...p,h),project(...q,h),project(...q,h+9),project(...p,h+9)].map(p=>p.join(',')).join(' ')} fill="#a5b8c2" fillOpacity=".7" stroke="#688897" strokeWidth=".6"/>;})}
 {structures[n].stairs.map(([x,z,w,d],i)=><g key={'stairs'+i} pointerEvents="none">{solid(x,z,w,d,h,3,'#506c7a','base')}{Array.from({length:14},(_,j)=>{const a=project(x+j*w/14,z,h+4),b=project(x+j*w/14,z+d,h+4);return <line key={j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#dbe9ee" strokeWidth="1.5"/>;})}</g>)}
 {structures[n].lifts.map(([x,z,w,d],i)=>solid(x,z,w,d,h,12,'#bacbd3','lift'+i))}
 {structures[n].pillars.map(([x,z],i)=>solid(x,z,2,2,h,15,'#879ca7','pillar'+i))}
 {structures[n].spiral&&<g pointerEvents="none">{Array.from({length:20},(_,i)=>{const [x,z]=structures[n].spiral,a=i*Math.PI*1.65/20,b=(i+1)*Math.PI*1.65/20;return <polygon key={i} points={poly([[x+3*Math.cos(a),z+3*Math.sin(a)],[x+8*Math.cos(a),z+8*Math.sin(a)],[x+8*Math.cos(b),z+8*Math.sin(b)],[x+3*Math.cos(b),z+3*Math.sin(b)]],h+i*.5)} fill="#849da9" stroke="#dce8ed" strokeWidth=".7"/>;})}</g>}
 <text x="15" y={n===1?420:40} fill="#345">Étage {n}</text></g>})}
 </svg><p>Maquette volumétrique indicative : murs, escalators, ascenseurs, piliers et escalier courbe inspirés des photos. Positions et dimensions non validées.</p>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{zones.filter(z=>!floor||z[1]===floor).map(([code])=><button key={code} aria-pressed={selected===code} onClick={()=>choose(code)}>D{Number(code)}</button>)}</div>
 {layout&&preview&&<div style={{marginTop:20}}><h3>D{Number(selected)} — Implantation historique</h3><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{layouts.map((l,i)=><button key={l.variant} aria-pressed={variant===i} onClick={()=>choose(selected,i)}>{l.variant}</button>)}</div><div style={{height:320,marginTop:12}}><PlanCanvas project={preview} view="3" step={1} orbitOnly/></div><p>{preview.items.length} mobiliers interprétés · dimensions estimées · Kimball non renseignés.</p><button className="primary" onClick={()=>onOpen(createStoreProject(layout))}>Ouvrir dans l’atelier Footplan</button></div>}
 </div>}</section>;
}
