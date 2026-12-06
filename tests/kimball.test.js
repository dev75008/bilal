import test from 'node:test';
import assert from 'node:assert/strict';
import {validKimballs,validDoc,createDemo,snapshot,parseImport,readProjects} from '../src/domain.js';
const row={group:'Descentes',code:'001234',product:'T-shirt',color:'Blanc',tint:'#ffffff',sizes:'XXS, XS, S',price:'4.50'};
test('Kimball validation accepts optional data and decimal prices',()=>{
  assert.equal(validKimballs(undefined),true);
  assert.equal(validKimballs([row]),true);
  assert.equal(validKimballs([{...row,price:''}]),true);
  for(const price of ['-1','1.234','NaN','abc'])assert.equal(validKimballs([{...row,price}]),false);
  assert.equal(validKimballs([{...row,tint:'red'}]),false);
  assert.equal(validKimballs(Array(201).fill(row)),false);
});
test('Kimball data survives snapshots, JSON import and local storage reload',()=>{
  const project=createDemo();
  assert.ok(validDoc(project));
  const before=snapshot(project);
  project.items[0].kimballs=[row,{...row,group:'Face A'}];
  assert.ok(validDoc(project));
  assert.notEqual(snapshot(project),before);
  const json=JSON.stringify({version:2,departments:[project],lastProjectId:project.id});
  assert.deepEqual(parseImport(json)[0].items[0].kimballs,project.items[0].kimballs);
  const restored=readProjects({getItem:key=>key==='atelier-footage-v2'?json:null});
  assert.equal(restored.error,'');
  assert.deepEqual(restored.saved[0].items[0].kimballs,project.items[0].kimballs);
});
