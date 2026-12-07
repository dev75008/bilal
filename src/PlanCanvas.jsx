import {kimballValue} from './domain.js';
import React, {useEffect, useRef, useState} from 'react';
import {catalogById, sectionColor, placeItem, walkwayRects} from './domain.js';
import {renderFurniture} from './renderer.js';

export function PlanCanvas({project,view='3',selected,pending,snap=true,step=1,onSelect=()=>{},onPlace=()=>{},onMove=()=>{},onError=()=>{},interactive=true,orbitOnly=false,showKimballs=false,showValue=false}) {
  const ref = useRef(null), camera = useRef({yaw:-.65,zoom:1,panX:0,panY:0}), gesture = useRef(null), latest = useRef(null), pointers = useRef(new Map());
  const [pivot,setPivot]=useState(false);
  latest.current = {project,view,selected,pending,snap,step,onSelect,onPlace,onMove,onError,showKimballs,showValue};
  const engine = useRef({});
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    if (!ctx) return;
    const draw = () => {
      const {project,view,selected,step,showKimballs,showValue} = latest.current;
      const width = canvas.clientWidth, height = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1,2);
      if (!width || !height) return;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); ctx.setTransform(ratio,0,0,ratio,0,0);
      const {yaw,zoom,panX,panY} = camera.current, scale = Math.min(width / (project.width + 5), height / (project.depth + 5)) * zoom;
      const projectPoint = (x,y,z) => [width / 2 + panX + (x * Math.cos(yaw) - z * Math.sin(yaw)) * scale, height * .53 + panY + ((x * Math.sin(yaw) + z * Math.cos(yaw)) * (view === '2' ? 1 : .52) - (view === '2' ? 0 : y * .85)) * scale];
      engine.current.ground = (x,y) => {const u=(x-width/2-panX)/scale,v=(y-height*.53-panY)/scale/(view==='2'?1:.52);return [u*Math.cos(yaw)+v*Math.sin(yaw),-u*Math.sin(yaw)+v*Math.cos(yaw)];};
      const poly = (points,fill,stroke) => {ctx.beginPath();points.forEach((point,i)=>i?ctx.lineTo(...point):ctx.moveTo(...point));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.stroke();};
      const rx=project.width/2, rz=project.depth/2;
      ctx.clearRect(0,0,width,height);poly([projectPoint(-rx,0,-rz),projectPoint(rx,0,-rz),projectPoint(rx,0,rz),projectPoint(-rx,0,rz)],'#f9fcfe','#b6cdd9');
      ctx.strokeStyle='#deebf1';ctx.lineWidth=1;
      for(let x=-rx;x<=rx+1e-8;x+=step){ctx.beginPath();ctx.moveTo(...projectPoint(x,0,-rz));ctx.lineTo(...projectPoint(x,0,rz));ctx.stroke();}
      for(let z=-rz;z<=rz+1e-8;z+=step){ctx.beginPath();ctx.moveTo(...projectPoint(-rx,0,z));ctx.lineTo(...projectPoint(rx,0,z));ctx.stroke();}
      const paths=walkwayRects(project);
      if(paths.length){
        ctx.save();ctx.beginPath();
        for(const r of paths){const pts=[projectPoint(r.x1,0,r.z1),projectPoint(r.x2,0,r.z1),projectPoint(r.x2,0,r.z2),projectPoint(r.x1,0,r.z2)];pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();}
        ctx.clip();const glass=ctx.createLinearGradient(0,0,width,height);glass.addColorStop(0,'#ffffffdd');glass.addColorStop(.4,project.walkway.color+'99');glass.addColorStop(.7,'#ffffffaa');glass.addColorStop(1,project.walkway.color+'bb');ctx.fillStyle=glass;ctx.fillRect(0,0,width,height);ctx.lineWidth=3;ctx.strokeStyle='#ffffffdd';ctx.stroke();ctx.restore();
      }
      const list=project.items.map(item=>gesture.current?.preview?.id===item.id?gesture.current.preview:item).sort((a,b)=>(a.x-b.x)*Math.sin(yaw)+(a.z-b.z)*Math.cos(yaw));
      engine.current.polygons=[];
      for(const item of list){
        const angle=item.r*Math.PI/180,corners=[[-item.l/2,-item.d/2],[item.l/2,-item.d/2],[item.l/2,item.d/2],[-item.l/2,item.d/2]].map(([x,z])=>projectPoint(item.x+x*Math.cos(angle)-z*Math.sin(angle),0,item.z+x*Math.sin(angle)+z*Math.cos(angle)));
        const color=sectionColor(item.section,project.category);ctx.lineWidth=item.id===selected?2.5:1;poly(corners,color+'55',item.id===selected?'#007b9d':'#92aab4');
        if(view==='3')renderFurniture(ctx,item,catalogById[item.type],projectPoint,yaw,color);
        const center=projectPoint(item.x,view==='3'?item.h+.2:0,item.z);
        if(showKimballs&&item.kimballs?.length){
          const rows=item.kimballs, n=rows.length, y=view==='3'?item.h+.04:0;
          const local=(x,z)=>projectPoint(item.x+x*Math.cos(angle)-z*Math.sin(angle),y,item.z+x*Math.sin(angle)+z*Math.cos(angle));
          const groups=['Produits'];
          groups.forEach((group,g)=>{const entries=rows,d=item.d/groups.length;
            entries.forEach((r,i)=>{const x=-item.l/2+i*item.l/entries.length,w=item.l/entries.length,z=-item.d/2+g*d;
              ctx.lineWidth=1;poly([local(x,z),local(x+w,z),local(x+w,z+d),local(x,z+d)],r.tint,'#ffffff');
              const p=local(x+w/2,z+d/2),pw=Math.hypot(...local(x+w,z).map((v,k)=>v-local(x,z)[k]));
              if(view==='2'&&r.code.trim()&&pw>r.code.length*7+8){
                ctx.font='600 12px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#ffffff';ctx.fillStyle='#244757';ctx.strokeText(r.code,p[0],p[1]+4);ctx.fillText(r.code,p[0],p[1]+4);
              }
            });
          });
          ctx.font='600 12px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#ffffff';ctx.fillStyle='#244757';
          const label=n+' emplacement(s) · '+new Set(rows.map(r=>r.code.trim()).filter(Boolean)).size+' réf.';
          ctx.strokeText(label,center[0],center[1]+12);ctx.fillText(label,center[0],center[1]+12);
        }
        if(showValue&&item.kimballs?.length){ctx.font='600 12px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#ffffff';ctx.fillStyle='#244757';const value=kimballValue(item.kimballs);ctx.strokeText(value,center[0],center[1]+12);ctx.fillText(value,center[0],center[1]+12);const count=new Set(item.kimballs.map(r=>r.code.trim()).filter(Boolean)).size;const detail=count+' réf.';ctx.strokeText(detail,center[0],center[1]+26);ctx.fillText(detail,center[0],center[1]+26);}
        ctx.font='600 12px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fffffff0';ctx.strokeText((item.name || catalogById[item.type].name),center[0],center[1]-5);ctx.fillStyle='#244757';ctx.fillText((item.name || catalogById[item.type].name),center[0],center[1]-5);
        engine.current.polygons.push({id:item.id,corners,center:projectPoint(item.x,view==='3'?item.h*.5:0,item.z)});
      }
    };
    engine.current.draw=draw;
    const observer=new ResizeObserver(draw);observer.observe(canvas);draw();return()=>observer.disconnect();
  },[]);
  useEffect(()=>{engine.current.draw?.();},[project,view,selected,pending,step,showKimballs,showValue]);
  const point=event=>{const bounds=ref.current.getBoundingClientRect();return [event.clientX-bounds.left,event.clientY-bounds.top];};
  const zoomAt=(x,y,factor,dx=0,dy=0)=>{
    const c=camera.current, canvas=ref.current, next=Math.max(.4,Math.min(5,c.zoom*factor)), k=next/c.zoom;
    c.panX=x-canvas.clientWidth/2-(x-canvas.clientWidth/2-c.panX)*k+dx;
    c.panY=y-canvas.clientHeight*.53-(y-canvas.clientHeight*.53-c.panY)*k+dy;
    c.zoom=next;engine.current.draw?.();
  };
  useEffect(()=>{
    const canvas=ref.current;
    if(!interactive)return;
    const wheel=e=>{e.preventDefault();const [x,y]=point(e);zoomAt(x,y,Math.exp(-e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1)*.0015));};
    canvas.addEventListener('wheel',wheel,{passive:false});
    return()=>canvas.removeEventListener('wheel',wheel);
  },[interactive]);
  const down=event=>{
    if(!interactive||(event.button!=null&&event.button!==0&&event.button!==2))return;
    if(event.button===2&&pending)return;
    const [x,y]=point(event),world=engine.current.ground?.(x,y);if(!world)return;
    if(event.pointerType==='touch'&&!pending){pointers.current.set(event.pointerId,[x,y]);if(pointers.current.size>1){gesture.current={kind:'pinch'};ref.current.setPointerCapture(event.pointerId);engine.current.draw?.();return;}}
    if(pending){if(Math.abs(world[0])<=project.width/2&&Math.abs(world[1])<=project.depth/2)onPlace(...world);return;}
    const inside=(points)=>{let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
    const hit=!orbitOnly&&[...(engine.current.polygons||[])].reverse().find(p=>inside(p.corners)||Math.hypot(x-p.center[0],y-p.center[1])<20);
    if(event.button===2&&hit)return;
    if(hit){const item=project.items.find(item=>item.id===hit.id);onSelect(hit.id);gesture.current={kind:'move',item,dx:item.x-world[0],dz:item.z-world[1],start:[x,y]};}
    else gesture.current=(event.button===2||pivot||((orbitOnly||event.shiftKey)&&view==='3'))?{kind:'orbit',x,yaw:camera.current.yaw}:{kind:'pan',x,y,panX:camera.current.panX,panY:camera.current.panY};
    ref.current.setPointerCapture(event.pointerId);
  };
  const move=event=>{
    const drag=gesture.current;if(!drag)return;const [x,y]=point(event);
    if(pointers.current.has(event.pointerId)){
      const before=[...pointers.current.values()];pointers.current.set(event.pointerId,[x,y]);
      const after=[...pointers.current.values()];
      if(drag.kind==='pinch'&&before.length===2&&after.length===2){
        const mid=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],dist=a=>Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
        const a=mid(before),b=mid(after);zoomAt(...a,dist(after)/Math.max(1,dist(before)),b[0]-a[0],b[1]-a[1]);return;
      }
    }
    if(drag.kind==='pinch')return;
    if(drag.kind==='pan'){camera.current.panX=drag.panX+x-drag.x;camera.current.panY=drag.panY+y-drag.y;}
    else if(drag.kind==='orbit'){camera.current.yaw=drag.yaw+(x-drag.x)*.008;}
    else if(Math.hypot(x-drag.start[0],y-drag.start[1])>5){const world=engine.current.ground(x,y);try{drag.preview=placeItem(drag.item,project,world[0]+drag.dx,world[1]+drag.dz,snap,step);}catch(error){onError(error.message);}}
    engine.current.draw?.();
  };
  const up=event=>{pointers.current.delete(event.pointerId);const drag=gesture.current;gesture.current=null;if(drag?.preview)onMove(drag.preview);engine.current.draw?.();};
  return <div className="plan-surface">
    <canvas ref={ref} onContextMenu={event=>{if(interactive)event.preventDefault();}} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={interactive?{touchAction:'none'}:undefined} onPointerCancel={()=>{pointers.current.clear();gesture.current=null;engine.current.draw?.();}} aria-label={interactive?'Plan du département. Les meubles sont aussi accessibles dans la liste sous le plan.':'Aperçu du plan'} />
    {interactive&&<div className="zoom-controls"><button type="button" aria-pressed={pivot} title="Activer la rotation sur les espaces vides" onClick={()=>setPivot(value=>!value)}>Pivoter</button><button type="button" aria-label="Réduire le zoom" onClick={()=>{camera.current.zoom=Math.max(.4,camera.current.zoom-.15);engine.current.draw();}}>−</button><button type="button" onClick={()=>{camera.current={yaw:-.65,zoom:1,panX:0,panY:0};engine.current.draw();}}>Recentrer</button><button type="button" aria-label="Augmenter le zoom" onClick={()=>{camera.current.zoom=Math.min(5,camera.current.zoom+.15);engine.current.draw();}}>+</button></div>}
  </div>;
}
