import {catalogById} from './domain.js';
export function renderKimballReport(doc,project,canvas,print){
    doc.title='Footplan — Kimball';
    const style=doc.createElement('style');style.textContent='body{font:12px Arial,sans-serif;margin:24px;color:#183544}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;text-align:left;overflow-wrap:anywhere}thead{display:table-header-group}tr{break-inside:avoid}img{max-width:100%;max-height:420px;object-fit:contain}';doc.head.append(style);
    const heading=doc.createElement('h1');heading.textContent='Footplan — '+(project.name||project.department||'Implantation');doc.body.append(heading);
    if(canvas){try{const image=doc.createElement('img');image.src=canvas.toDataURL('image/png');image.alt='Vue actuelle du plan';doc.body.append(image);}catch{}}
    const table=doc.createElement('table'),head=table.createTHead(),body=table.createTBody();
    const headers=['Mobilier','Section','Position','Kimball','Produit','Couleur','Tailles','Prix'];
    const hr=head.insertRow();headers.forEach(v=>{const th=doc.createElement('th');th.textContent=v;hr.append(th);});
    project.items.forEach(x=>{const counts={};(x.kimballs||[]).forEach(r=>{counts[r.group]=(counts[r.group]||0)+1;const tr=body.insertRow();[x.name||catalogById[x.type].name,x.section,r.group+' '+counts[r.group],r.code,r.product,r.color,r.sizes,r.price].forEach(v=>{tr.insertCell().textContent=String(v??'');});});});
    doc.body.append(table);const button=doc.createElement('button');button.textContent='Imprimer / Enregistrer en PDF';button.onclick=print;doc.body.prepend(button);style.textContent+='@media print{button{display:none}}';
}
