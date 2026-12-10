import {catalogById,sectionColor,walkwayRects} from './domain.js';
export function captureImplantation(project,item){
 const canvas=document.createElement('canvas'),rows=item.kimballs||[],width=1800,planWidth=960;
 canvas.width=width;canvas.height=Math.max(1000,190+rows.length*92);
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Capture indisponible.');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,width,canvas.height);
 const text=(value,x,y,size=24,color='#244757',bold=false)=>{ctx.font=(bold?'600 ':'')+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(String(value),x,y);};
 const wrap=(value,x,y,w)=>{ctx.font='22px sans-serif';let line='',lines=[];for(const c of String(value||'—')){if(ctx.measureText(line+c).width>w&&line){lines.push(line);line='';}line+=c;}lines.push(line);lines.slice(0,3).forEach((l,i)=>text(l,x,y+i*24,22));};
 text(project.name||'Implantation',48,60,34,'#244757',true);text('Plan du département',48,112,24);
 const scale=Math.min((planWidth-100)/project.width,790/project.depth),ox=planWidth/2,oy=540;
 const rect=(x,z,l,d,fill)=>{ctx.fillStyle=fill;ctx.fillRect(ox+x*scale,oy+z*scale,l*scale,d*scale);};
 rect(-project.width/2,-project.depth/2,project.width,project.depth,'#edf4f7');
 for(const r of walkwayRects(project))rect(r.x1,r.z1,r.x2-r.x1,r.z2-r.z1,project.walkway.color);
 for(const m of [...project.items.filter(m=>m.id!==item.id),item]){ctx.save();ctx.translate(ox+m.x*scale,oy+m.z*scale);ctx.rotate(m.r*Math.PI/180);ctx.fillStyle=sectionColor(m.section,project.category);ctx.globalAlpha=m.id===item.id?1:.45;ctx.fillRect(-m.l*scale/2,-m.d*scale/2,m.l*scale,m.d*scale);ctx.globalAlpha=1;ctx.strokeStyle=m.id===item.id?'#007b9d':'#92aab4';ctx.lineWidth=m.id===item.id?5:1;ctx.strokeRect(-m.l*scale/2,-m.d*scale/2,m.l*scale,m.d*scale);ctx.restore();if(m.id===item.id){ctx.textAlign='center';text(m.name||catalogById[m.type].name,ox+m.x*scale,oy+m.z*scale-12,22,'#00465b',true);ctx.textAlign='left';}}
 const x=planWidth+30;text(item.name||catalogById[item.type].name,x,112,32,'#244757',true);
 text('Kimball',x,165,22,'#244757',true);text('Produit',x+215,165,22,'#244757',true);text('Couleur',x+580,165,22,'#244757',true);
 rows.forEach((r,i)=>{const y=185+i*92;ctx.fillStyle=i%2?'#ffffff':'#edf4f7';ctx.fillRect(x-10,y,width-x-20,92);wrap(r.code,x,y+26,195);wrap(r.product,x+215,y+26,345);wrap(r.color,x+580,y+26,190);});
 if(!rows.length)text('Aucun Kimball renseigné.',x,220);
 const a=document.createElement('a');a.download='footplan-implantation-'+item.id+'.png';a.href=canvas.toDataURL('image/png');a.click();
}
