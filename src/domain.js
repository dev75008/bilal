import {catalog} from './catalog.js';
import {departments} from './departments.js';
import {demo} from './demo.js';

export {catalog, departments};
export const catalogById = Object.fromEntries(catalog.map(entry => [entry.id, entry]));
export const colors = ['#72967a','#bcaa84','#a0b4c0','#b792a3','#a1a175','#85a4a2','#b88d71','#9a99b7','#99af77','#81a4bb','#c1a273','#ab8c96','#7f9e7c','#a8b391','#8fabb0','#b5a9bf','#c0ac9a','#8fb0a1','#af9d7d','#9bafbc'];
const legacy = {'Département 04':['04 034 — Robes'], 'Sacs femmes':['Cross body bags','Tote bags','Backpacks'], 'Chaussures femmes':['07 002 — Heels.','Baskets','Bottes','Chaussures plates']};
export function uid() {
  if(typeof globalThis.crypto.randomUUID==='function')return 'dep-'+globalThis.crypto.randomUUID();
  // getRandomValues also works when a public host is opened over HTTP.
  const bytes=globalThis.crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
  const hex=Array.from(bytes,value=>value.toString(16).padStart(2,'0')).join('');
  return 'dep-'+[hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
export const knownFootage = item => Number.isFinite(item.footageOverride) || Number.isFinite(catalogById[item.type]?.footage) || Number.isFinite(catalogById[item.type]?.perMetre);
export const feet = item => Number.isFinite(item.footageOverride) ? item.footageOverride : catalogById[item.type]?.perMetre ? Math.round(item.l * catalogById[item.type].perMetre * 10) / 10 : catalogById[item.type]?.footage ?? 0;
export const round = value => Math.round(value * 10) / 10;
export function sectionOptions(category, items = [], includeLegacy = false) {
  const official = departments.find(dep => dep.key === category)?.sections.filter(section => !section.code.endsWith(' 000')).map(section => section.code + ' — ' + section.label) || [];
  const used = new Set(items.flatMap(item => [item.section,item.second]));
  return [...official,...(legacy[category] || []).filter(section => includeLegacy || used.has(section)), 'Non affecté'];
}
export function sectionColor(section, category) {
  return section === 'Non affecté' ? '#a3b2b9' : colors[Math.max(0,sectionOptions(category, [], true).indexOf(section)) % colors.length];
}
export function validDoc(doc) {
  if (!doc || typeof doc.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(doc.id) || typeof doc.name !== 'string' || !doc.name.trim() || doc.name.length > 80 || !departments.some(dep => dep.key === doc.category) || !['width','depth'].every(key => Number.isFinite(doc[key]) && doc[key] >= 3 && doc[key] <= 60) || !Array.isArray(doc.items) || doc.items.length > 300) return false;
  if(doc.walkway!==undefined&&!validWalkway(doc.walkway))return false;
  const allowed = sectionOptions(doc.category, [], true);
  return new Set(doc.items.map(item => item?.id)).size === doc.items.length && doc.items.every(item => item && Number.isFinite(item.id) && Object.hasOwn(catalogById,item.type) && (item.name === undefined || typeof item.name === 'string' && item.name.trim().length > 0 && item.name.length <= 80) && validKimballs(item.kimballs) && ['x','z','r','l','d','h'].every(key => Number.isFinite(item[key])) && Math.abs(item.x) <= 60 && Math.abs(item.z) <= 60 && item.r >= 0 && item.r < 360 && item.l >= .1 && item.l <= 10 && item.d >= .1 && item.d <= 10 && item.h >= .1 && item.h <= 5 && allowed.includes(item.section) && (item.footageOverride === undefined || Number.isFinite(item.footageOverride) && item.footageOverride >= 0 && item.footageOverride <= 10000) && (!item.second || allowed.includes(item.second) && item.second !== item.section && Number.isFinite(item.share) && item.share >= 0 && item.share <= feet(item)));
}
export function snapshot(doc) { const {id,name,category,width,depth,items,walkway} = doc; return JSON.stringify({id,name,category,width,depth,items,walkway}); }
export const isDirty = (doc, saved) => !!doc && (!saved || snapshot(doc) !== snapshot(saved));
export function newProject(category = departments[0].key, width = 10, depth = 8) {
  const dep = departments.find(entry => entry.key === category);
  return {id:uid(),name:'D' + Number(dep.code),category,width,depth,items:[]};
}
export function createDemo() {
  const project = {...newProject(demo.category,demo.width,demo.depth),name:demo.name};
  project.items = demo.fixtures.map(([type,section,x,z,r], index) => ({id:index + 1,type,x,z,r,...catalogById[type].dimensions,section:sectionOptions(demo.category).find(value => value.startsWith('01 ' + section))}));
  // Illustrative products only: no actual Primark references or prices.
  const palette=[['Noir','#25272b'],['Beige','#d4c0a3'],['Rose','#d8a0b0'],['Bleu','#799bb7'],['Écru','#eee8da']];
  project.items=project.items.map((item,i)=>({...item,kimballs:Array.from({length:2+i%3},(_,j)=>{
    const [color,tint]=palette[(i+j)%palette.length];
    return {group:'Emplacements',code:'DEMO-'+String(i+1).padStart(2,'0')+'-'+(j+1),product:'Démo — '+item.section.split(' — ').pop(),color,tint,sizes:'Taille unique',quantity:6+(i+j)%5*3,price:['8.00','10.00','12.00','15.00'][((i+j)%4)]};
  })}));
  return project;
}
export function totals(project) {
  const rows = new Map();
  for (const item of project.items) {
    for (const [section,value] of [[item.section, feet(item) - (item.second ? item.share : 0)], ...(item.second ? [[item.second,item.share]] : [])]) {
      const row = rows.get(section) || {section,value:0,unknown:0};
      row.value += value; if (!knownFootage(item)) row.unknown++; rows.set(section,row);
    }
  }
  return [...rows.values()].map(row => ({...row,value:Number(row.value.toFixed(2))}));
}
export function placeItem(item, project, x, z, snap = true, step = 1) {
  const angle = item.r * Math.PI / 180;
  const extentX = (Math.abs(Math.cos(angle)) * item.l + Math.abs(Math.sin(angle)) * item.d) / 2;
  const extentZ = (Math.abs(Math.sin(angle)) * item.l + Math.abs(Math.cos(angle)) * item.d) / 2;
  const fit = (value, half, extent) => {
    const min = -half + extent, max = half - extent;
    if (min > max + 1e-8) throw new Error('Ce mobilier dépasse les dimensions du département.');
    if (!snap) return Math.max(min, Math.min(max,value));
    const first = Math.ceil((min + half) / step - 1e-9), last = Math.floor((max + half) / step + 1e-9);
    if (first > last) return Math.max(min, Math.min(max,value));
    return Number((-half + Math.max(first, Math.min(last, Math.round((value + half) / step))) * step).toFixed(6));
  };
  const next={...item,x:fit(x,project.width / 2,extentX),z:fit(z,project.depth / 2,extentZ)};
  if(walkwayRects(project).some(r=>next.x+extentX>r.x1&&next.x-extentX<r.x2&&next.z+extentZ>r.z1&&next.z-extentZ<r.z2))throw new Error('Ce mobilier empiète sur le Walk Way.');
  return next;
}
export function readProjects(storage) {
  const result = {saved:[],drafts:[],lastProjectId:null,error:''};
  try {
    const raw = storage.getItem('atelier-footage-v2');
    if (raw) {
      const data = JSON.parse(raw);
      if (data.version !== 2 || !Array.isArray(data.departments) || data.departments.length > 100 || !data.departments.every(validDoc) || new Set(data.departments.map(doc => doc.id)).size !== data.departments.length) throw Error();
      result.saved = data.departments; result.lastProjectId = data.lastProjectId;
    } else {
      const old = JSON.parse(storage.getItem('atelier-footage-v1') || 'null');
      if (old) for (const dep of departments) { const doc = {...newProject(dep.key),name:dep.key + ' — ancien plan',items:old[dep.key]}; if (validDoc(doc) && doc.items.length) result.saved.push(doc); }
    }
  } catch {result.error = 'Les sauvegardes locales sont indisponibles ou illisibles. Importez un export pour restaurer vos projets.';}
  try {
    const data = JSON.parse(storage.getItem('atelier-footage-recovery-v1') || 'null');
    if (data?.version === 1 && Array.isArray(data.drafts) && data.drafts.length <= 100 && data.drafts.every(validDoc)) result.drafts = data.drafts.filter(doc => isDirty(doc,result.saved.find(saved => saved.id === doc.id)));
  } catch {result.error ||= 'La récupération locale est indisponible. Enregistrez ou exportez votre travail.';}
  return result;
}
export function parseImport(text) {
  const data = JSON.parse(text);
  let docs;
  if (data?.version === 2) docs = data.departments;
  else if (data?.version === 1 && data.plans) docs = ['Sacs femmes','Chaussures femmes'].map(category => ({...newProject(category),items:data.plans[category]}));
  if (!Array.isArray(docs) || !docs.length || docs.length > 100 || !docs.every(validDoc)) throw new Error('Fichier incompatible. Choisissez un export Atelier Footage valide.');
  return docs.map(doc => ({...doc,id:uid(),name:doc.name.slice(0,70) + ' (importé)'}));
}

export const walkwayTypes = {none:'Sans Walk Way',straight:'Walk Way central',l:'Walk Way en L',u:'Walk Way en U',cross:'Walk Way en croix',custom:'Walk Way personnalisé'};
function validWalkway(w){return !!w&&Object.hasOwn(walkwayTypes,w.type)&&Number.isFinite(w.width)&&w.width>=.5&&w.width<=10&&['vertical','horizontal'].includes(w.orientation)&&Number.isFinite(w.offset)&&Math.abs(w.offset)<=100&&typeof w.block==='boolean'&&/^#[0-9a-f]{6}$/i.test(w.color)&&typeof w.path==='string'&&w.path.length<=500&&(w.type!=='custom'||parseWalkwayPath(w.path)!==null);}
function parseWalkwayPath(path){const points=path.trim().split(';').map(pair=>pair.trim().split(',').map(Number));return points.length>=2&&points.length<=20&&points.every(p=>p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=100))&&points.slice(1).every((p,i)=>p[0]===points[i][0]||p[1]===points[i][1])?points:null;}
export function walkwayRects(project){
 const w=project.walkway;if(!w||w.type==='none')return [];
 const paths={straight:[[50,0],[50,100]],l:[[25,0],[25,75],[100,75]],u:[[25,0],[25,75],[75,75],[75,0]],cross:[[50,0],[50,100]]};
 const points=w.type==='custom'?parseWalkwayPath(w.path):paths[w.type];if(!points)return [];
 const rects=[],half=w.width/2,rx=project.width/2,rz=project.depth/2;
 const add=(a,b)=>{const convert=([u,v])=>w.orientation==='horizontal'?[(v/100-.5)*project.width,(u/100-.5)*project.depth+w.offset/100*project.depth]:[(u/100-.5)*project.width+w.offset/100*project.width,(v/100-.5)*project.depth];const [x,z]=convert(a),[xx,zz]=convert(b);const x1=Math.max(-rx,Math.min(x,xx)-half),x2=Math.min(rx,Math.max(x,xx)+half),z1=Math.max(-rz,Math.min(z,zz)-half),z2=Math.min(rz,Math.max(z,zz)+half);if(x2>x1&&z2>z1)rects.push({x1,x2,z1,z2});};
 points.slice(1).forEach((p,i)=>add(points[i],p));if(w.type==='cross')add([0,50],[100,50]);return rects;
}

export function validKimballs(rows){
  const bounded=(v,n)=>typeof v==='string'&&v.length<=n;
  return rows===undefined||Array.isArray(rows)&&rows.length<=200&&rows.every(r=>r&&['Descentes','Face A','Face B','TG 1','TG 2','TG','Emplacements'].includes(r.group)&&bounded(r.code,40)&&bounded(r.product,120)&&bounded(r.color,60)&&bounded(r.sizes,120)&&typeof r.tint==='string'&&/^#[0-9a-f]{6}$/i.test(r.tint)&&(r.quantity===undefined||Number.isInteger(r.quantity)&&r.quantity>=0&&r.quantity<=1000000)&&bounded(r.price,20)&&(r.price===''||/^\d+(\.\d{1,2})?$/.test(r.price)&&Number.isFinite(Number(r.price))));
}

export const kimballQuantity=r=>r.quantity??1;
export const kimballCents=r=>r.price===''?null:Math.round(Number(r.price)*100)*kimballQuantity(r);
export function kimballTotals(rows=[]){
 return rows.reduce((a,r)=>{const q=kimballQuantity(r),v=kimballCents(r);return {quantity:a.quantity+q,cents:a.cents+(v??0),missing:a.missing+(v===null&&q>0?1:0)};},{quantity:0,cents:0,missing:0});
}
export const euro=cents=>(cents/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
export const kimballValue=rows=>{const t=kimballTotals(rows);return euro(t.cents)+(t.missing?' (prix manquants)':'');};
