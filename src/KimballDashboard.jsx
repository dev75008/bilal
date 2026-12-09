import React,{useState} from 'react';
import {catalogById,kimballTotals,kimballQuantity,sectionColor,euro} from './domain.js';
const fmt=n=>n.toLocaleString('fr-FR');
const refs=rows=>new Set(rows.map(r=>r.code.trim()).filter(Boolean)).size;
export function KimballDashboard({project,onSelect,onPrint,onExport,onVisitReport}){
 const [mode,setMode]=useState('cents'),[query,setQuery]=useState(''),[filter,setFilter]=useState(null),[hover,setHover]=useState(null);
 const all=project.items.flatMap(x=>x.kimballs||[]),total=kimballTotals(all);
 const populated=project.items.filter(x=>(x.kimballs||[]).some(r=>r.code.trim())).length;
 const summarize=(name,rows,color)=>({name,color,...kimballTotals(rows),refs:refs(rows)});
 const sections=[...new Set(project.items.map(x=>x.section))].map(name=>summarize(name,project.items.filter(x=>x.section===name).flatMap(x=>x.kimballs||[]),sectionColor(name,project.category))).filter(x=>x.quantity||x.refs||x.cents);
 const colors=[...new Set(all.map(r=>r.color.trim()||'Non renseignée'))].map(name=>summarize(name,all.filter(r=>(r.color.trim()||'Non renseignée')===name),all.find(r=>(r.color.trim()||'Non renseignée')===name)?.tint||'#a3b2b9'));
 const ranked=project.items.map(x=>({...summarize(x.name||catalogById[x.type].name,x.kimballs||[],sectionColor(x.section,project.category)),item:x})).filter(x=>x.quantity||x.refs).sort((a,b)=>b[mode]-a[mode]);
 const display=n=>mode==='cents'?euro(n):fmt(n);
 const sum=sections.reduce((n,x)=>n+x[mode],0);
 let offset=0;const stops=sections.filter(x=>x[mode]>0).map(x=>{const start=offset;offset+=x[mode]/sum*100;return x.color+' '+start+'% '+offset+'%';});
 const hovered=sections.find(x=>x.name===hover&&x[mode]>0);
 const inspectRing=e=>{const box=e.currentTarget.getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2,r=Math.hypot(dx,dy)/(box.width/2);if(r<.72||r>1||!sum){setHover(null);return;}const angle=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;let end=0;const section=sections.find(x=>{end+=x[mode]/sum*360;return angle<end;});setHover(section?.name??null);};
 const coverage=project.items.length?Math.round(populated/project.items.length*100):0;
 const matches=ranked.filter(x=>(!filter||x.item.section===filter)&&(!query.trim()||(x.item.kimballs||[]).some(r=>r.code.includes(query.trim()))));
 return <section className="allocation-panel kd" aria-label="Kimball du département">
 <header className="kd-header"><div><h2>Kimball du département</h2><p>{project.category}</p></div><div className="kd-actions"><button onClick={onPrint}>Imprimer / PDF</button><button onClick={onExport}>Exporter Excel</button></div></header>
 <div className="kd-hero"><span>Valeur marchande connue</span><strong>{euro(total.cents)}</strong><small>{total.missing?total.missing+' prix à compléter':'Au prix de vente'}</small></div>
 <div className="kd-kpis">{[['Références uniques',fmt(refs(all))],['Quantité totale',fmt(total.quantity)],['Mobiliers renseignés',populated+' / '+project.items.length],['Prix moyen connu',total.quantity-all.filter(r=>r.price==='').reduce((n,r)=>n+kimballQuantity(r),0)>0?euro(Math.round(total.cents/(total.quantity-all.filter(r=>r.price==='').reduce((n,r)=>n+kimballQuantity(r),0)))):'—']].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
 <div className="kd-panel"><h3>Répartition par section</h3><div className="kd-actions">{[['cents','Valeur €'],['quantity','Quantités'],['refs','Kimball']].map(([key,label])=><button key={key} aria-pressed={mode===key} onClick={()=>{setHover(null);setMode(key);}}>{label}</button>)}</div>
 <div className="kd-chart"><div className="kd-ring" onPointerMove={inspectRing} onPointerDown={inspectRing} onPointerLeave={()=>setHover(null)} role="img" aria-label={'Total par section : '+display(sum)} style={{background:sum?'conic-gradient('+stops.join(',')+')':'#dce4e8'}}><div><strong>{hovered?(hovered[mode]/sum*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %':display(sum)}</strong><small>{hovered?display(hovered[mode]):mode==='refs'?'Réf. par section':'Total'}</small>{hovered&&<small style={{maxWidth:'100%',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}} title={hovered.name}>{hovered.name}</small>}</div></div><div className="kd-bars">{sections.map(x=><button key={x.name} aria-pressed={filter===x.name} onPointerEnter={()=>setHover(x.name)} onPointerLeave={()=>setHover(null)} onFocus={()=>setHover(x.name)} onBlur={()=>setHover(null)} onClick={()=>setFilter(filter===x.name?null:x.name)}><span><i style={{background:x.color}}/>{x.name}</span><b>{display(x[mode])}</b><span className="kd-track"><i style={{width:(sum?x[mode]/sum*100:0)+'%',background:x.color}}/></span></button>)}</div></div>
 {mode==='refs'&&<small>Une référence présente dans plusieurs sections est comptée dans chacune.</small>}</div>
 <div className="kd-panel"><h3>Couleurs · quantités</h3><div className="kd-bars">{colors.sort((a,b)=>b.quantity-a.quantity).map(x=><div key={x.name}><span><i style={{background:x.color}}/>{x.name}</span><b>{fmt(x.quantity)}</b><span className="kd-track"><i style={{width:(total.quantity?x.quantity/total.quantity*100:0)+'%',background:x.color}}/></span></div>)}</div></div>
 <div className="kd-panel"><h3>Mobiliers renseignés · {coverage} %</h3><div className="kd-track"><i style={{width:coverage+'%',background:'#369b9a'}}/></div><p>{populated} sur {project.items.length} mobiliers avec un Kimball</p></div>
 <div className="kd-panel"><h3>Classement des mobiliers</h3><label>Rechercher un Kimball<input value={query} onChange={e=>setQuery(e.target.value)}/></label>{filter&&<button onClick={()=>setFilter(null)}>Effacer le filtre : {filter}</button>}<div className="kd-ranking">{matches.map(x=><button key={x.item.id} onClick={()=>onSelect(x.item.id)}><span>{x.name}<small>{x.item.section}</small></span><b>{display(x[mode])}{mode==='cents'&&x.missing?' *':''}</b></button>)}{!matches.length&&<p>Aucun mobilier correspondant.</p>}</div></div>
 <div className="kd-panel"><h3>Dossier de visite</h3><p>Plans numérotés, analyse commerciale et fiches détaillées de tous les mobiliers.</p><button className="primary" onClick={onVisitReport}>Générer le dossier de visite</button></div>
 </section>;
}
