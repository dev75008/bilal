import {productForSection,productForSlot,hangingProducts,railFamilies} from './visit-products.js';

export function productDisplay(project,item,definition,fixtureParts,modelFor,itemIndex=0) {
  const profiles=[productForSection(project.category,item.section),item.second?productForSection(project.category,item.second):null].filter(Boolean);
  if(!profiles.length||definition.id==='Mur'||['column','mannequin'].includes(definition.family))return {placements:[],supports:[]};
  const palette=profile=>['boots','slippers','flats','heels','trainers','suitcase'].includes(profile.type)?['#252525','#e8e4da','#8b7765','#575953','#b4b6b8']:['robe','pyjamas','socks','insoles'].includes(profile.type)?['#eee8df','#d8b8bf','#897467','#292929','#f5f3ed']:profile.audience==='men'?['#2456a6','#e2a04b','#26796b','#f2eee5','#a13e51']:profile.audience==='baby'?['#74cbb5','#ef94b5','#f5d36e','#8cb7ed']:profile.audience==='children'?['#e74f67','#347ed1','#f5b934','#35a98a','#a46bd1']:['#e76f91','#b34e86','#2878bd','#299b83','#f2bd50','#f4e8d9'];
  const model=(profile,index)=>{const colors=palette(profile);return modelFor(profile,colors[(itemIndex+Math.floor(index/2))%colors.length]);};
  const supports=[],placements=[];
  if(railFamilies.has(definition.family)&&item.h>.7&&profiles.every(profile=>hangingProducts.has(profile.type))){
    const count=Math.min(12,Math.max(1,Math.floor(item.l/.14))),railHeight=item.h*(definition.family==='rail'?.9:.84);
    for(let index=0;index<count;index++){
      const profile=productForSlot(project,item,index,count);if(!profile)continue;
      const product=model(profile,index),scale=Math.min(1,(railHeight-.14)/product.height,item.d*.82/product.width,item.l/count*.75/product.depth);
      if(scale<=0)continue;
      const x=count===1?0:-item.l*.34+index*item.l*.68/(count-1);
      placements.push({profile,model:product,x,y:railHeight-.08-product.height*scale,z:0,scale,rx:0,ry:Math.PI/2});
      // Indicative hangers sit below the rail; they do not change the fixture or its footage.
      supports.push({x,y:railHeight-.045,z:0,w:.007,h:.007,d:Math.min(item.d*.75,product.width*scale*.7)});
    }
    return {placements,supports};
  }
  // Shoe and accessory pegs: use the actual structural hook positions rather than invented shelves.
  const pegTypes=new Set(['trainers','boots','slippers','flats','sandals','heels','flipflops','insoles','socks','tights']);
  if(definition.family==='peg'&&profiles.every(profile=>pegTypes.has(profile.type))){
    const hooks=fixtureParts.filter(p=>!p.cylinder&&p.w<item.l*.03&&p.d>item.d*.7&&p.h<item.h*.025);
    for(const [index,hook] of hooks.entries()){
      const profile=productForSlot(project,item,index,hooks.length);if(!profile)continue;
      const product=model(profile,index);
      const scale=Math.min(1,item.l*.14/product.width,item.h*.12/product.height,item.d*.35/product.depth);
      if(!Number.isFinite(scale)||scale<=0)continue;
      for(const sign of [-1,1])placements.push({profile,model:product,x:hook.x,y:Math.max(0,hook.y-product.height*scale),z:sign*item.d*.29,scale,rx:0,ry:sign===1?0:Math.PI});
    }
    if(placements.length)return {placements,supports};
  }
  const surfaces=fixtureParts.filter(part=>!part.cylinder&&part.w>=item.l*.35&&part.d>=item.d*.35&&part.h<.13&&part.y+part.h>=.16).map(part=>({x:part.x,z:part.z,w:part.w,d:part.d,y:part.y+part.h})).sort((a,b)=>a.y-b.y);
  const shelves=surfaces.filter((surface,index)=>!index||surface.y-surfaces[index-1].y>.04).slice(-8);
  if(!shelves.length){
    const heights=item.h>.9?[item.h*.36,item.h*.72]:[item.h*.95];
    for(const y of heights){const surface={x:0,z:0,w:item.l*.8,d:item.d*.72,y};shelves.push(surface);supports.push({x:0,y:y-.012,z:0,w:surface.w,h:.024,d:surface.d});}
  }
  const widest=Math.max(...profiles.map(profile=>model(profile,0).width));
  const counts=shelves.map(surface=>Math.min(6,Math.max(1,Math.floor(surface.w/Math.max(.25,widest+.05))))),total=counts.reduce((sum,count)=>sum+count,0);
  let slot=0;
  for(const [row,surface] of shelves.entries()){
    const columns=counts[row],slotWidth=surface.w/columns;
    for(let column=0;column<columns;column++,slot++){
      const profile=productForSlot(project,item,slot,total);if(!profile)continue;
      const product=model(profile,column),clearance=shelves[row+1]?Math.max(.045,shelves[row+1].y-surface.y-.035):product.height+.03;
      const flat=product.clothing,scale=Math.min(1,slotWidth*.85/product.width,surface.d*.82/(flat?product.height:product.depth),clearance/(flat?product.depth:product.height));
      if(profile.type==='pyjamas'&&flat){
        const layerHeight=product.depth*scale;
        const layers=Math.max(1,Math.min(3,Math.floor(clearance/Math.max(.01,layerHeight))));
        for(let layer=0;layer<layers;layer++)placements.push({profile,model:product,x:surface.x+(column-(columns-1)/2)*slotWidth,y:surface.y+.006+layerHeight*(layer+.6),z:surface.z+product.height*scale*.5,scale,rx:-Math.PI/2,ry:0});
        continue;
      }
      placements.push({profile,model:product,x:surface.x+(column-(columns-1)/2)*slotWidth,y:surface.y+.006+(flat?product.depth*scale*.6:0),z:surface.z+(flat?product.height*scale*.5:0),scale,rx:flat?-Math.PI/2:0,ry:0});
    }
  }
  return {placements,supports};
}
