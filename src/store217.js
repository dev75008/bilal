import {catalogById,departments,newProject,sectionOptions,validDoc,placeItem} from './domain.js';
// Historical photo interpretation. Coordinates are normalized estimates, not surveyed dimensions.
// Unknown fixture types are omitted; no product references or prices are fabricated.
const T={R1:'R1',R5:'R5',R6:'census-G',R11:'census-J',T1:'census-CA',T2:'census-CC',T3:'census-CD',T4:'census-CE',T5:'census-CF',T6:'census-CG',AC1:'census-BK',AC2:'census-BL'};
export const storeLayouts=[
{code:'08',floor:1,variant:'Historique',width:20,depth:24,rows:[['R1','Swim','042',15,12],['R1','Short','023',15,30],['T6','Body','',15,42],['T2','Cami','008',48,45],['T5','Vest','008',25,58],['T2','Vest','008',40,58],['R5','Bottom','016',75,56],['R5','Basic stretch','005',25,70],['R1','Basic stretch','005',40,70],['T4','Basic stretch','005',25,82],['T6','Basic stretch','005',40,82],['T2','Fashion','051',60,82],['T3','Fashion','051',35,94,45],['R5','Longline','008',57,94,45],['R1','Longline','008',70,94,45],['T2','Bottom','016',78,44],['R5','Bottom','016',78,78,90],['T5','Tops','008',90,75,90],['T6','Tops','008',90,85,90]]},
{code:'01',floor:2,variant:'Plan A',width:24,depth:18,rows:[['R1','Travel','010',90,35,90],['R1','Sac à dos','001',90,57,90],['AC1','Jewellery','016',63,67],['AC2','Bonnet','022',63,77],['R1','Tote bags','001',75,78],['R6','Bags licence','001',90,78],['R1','Echarpe','031',63,90],['R1','Cross body','001',75,90],['R6','Cross body','001',90,90]]},
{code:'01',floor:2,variant:'Plan B',width:24,depth:18,rows:[['R1','Travel','010',32,15],['R5','Luggage','010',44,15],['R5','Scarves','031',10,32,90],['R5','Scarves','031',20,32,90],['AC2','Bonnet','022',30,32,90],['AC2','Jewellery','016',40,32,90],['R6','Bags licence','001',14,65,90],['R6','Cross body','001',25,65,90],['AC1','Ceintures','013',40,76],['R1','Tote bags','001',30,90,90],['AC2','Wallets','004',43,90]]},
{code:'04',floor:2,variant:'Nightwear',width:26,depth:14,rows:[['R5','Folded Minx','023',12,22,90],['R5','Pack briefs','011',23,22,90],['T2','Separates short','029',44,22,90],['T2','Separates cami','029',55,22,90],['T3','Hanging','025',66,22,90],['T3','Set long','007',77,22,90],['T4','Woven','',44,48,90],['T4','Vest short','029',55,48,90],['R1','Set court','007',66,48,90],['T3','Set short','007',77,48,90],['T2','Folded','023',12,70,90],['T2','Folded','023',23,70,90],['R1','Robe','',35,70,90],['T4','Boyfriend print','',44,70,90],['T4','Boyfriend short','',55,70,90],['R1','Set long','007',66,70,90],['T3','Edit','',77,70,90],['T2','Folded','023',12,90,90],['T2','Folded','023',23,90,90],['T3','Hanging separates','029',66,90,90],['T5','Bras hiver','001',35,25],['R5','Slippers','',35,48,90],['T2','Boyfriend','',44,90,90],['T2','JTL','',55,90,90]]},
{code:'07',floor:2,variant:'Plan A',width:24,depth:16,rows:[['R5','Boots','008',32,20],['R5','Boots','008',44,20],['R6','Flats','004',70,20],['R6','Casual','018',90,32,90]]},
{code:'07',floor:2,variant:'Plan B',width:24,depth:16,rows:[['R6','Casual','018',65,20],['R6','Flats','004',85,25,90],['R6','Boots','008',90,52,90],['R6','Boots','008',90,75,90]]},
{code:'11',floor:2,variant:'Historique',width:12,depth:20,rows:[['R1','Throw','012',35,12],['R1','Candle','026',20,35],['R1','Cushions','011',55,48],['R5','Kitchen licence','039',55,68]]},
{code:'15',floor:2,variant:'Girls',width:9,depth:18,rows:[['T2','Pyjama','016',25,15],['R5','Pyjama','016',25,32],['R1','Underwear','001',75,28,90],['R1','Access','021',75,48,90],['R1','Access','021',75,65,90]]},
{code:'23',floor:2,variant:'Historique',width:18,depth:14,rows:[['R5','Make up','002',25,20,60],['R5','False nails','003',48,20,60],['R5','Lips','002',25,43,60],['R5','Eyes','002',25,72,60],['R5','Wigs & hygiene','006',48,72,60],['R5','Hair','009',72,45,60],['R1','Electricals','022',90,78]]}
];
export function createStoreProject(layout){
 const dep=departments.find(d=>d.code===layout.code);
 const p={...newProject(dep.key,layout.width,layout.depth),name:'217 — D'+Number(layout.code)+' — '+layout.variant+' (estimé)'};
 p.items=layout.rows.map(([type,name,code,x,z,r=0],i)=>{
 const id=T[type],section=sectionOptions(dep.key).find(s=>s.startsWith(dep.code+' '+code+' — '))||'Non affecté';
 return placeItem({id:i+1,type:id,name,x:0,z:0,r,...catalogById[id].dimensions,section},p,(x/100-.5)*p.width,(z/100-.5)*p.depth,false);
 });
 if(!validDoc(p))throw Error('Implantation historique invalide');
 return p;
}
