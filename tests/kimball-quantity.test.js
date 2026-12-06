import test from 'node:test';
import assert from 'node:assert/strict';
import {validKimballs,kimballQuantity,kimballTotals,kimballCents} from '../src/domain.js';
const row={group:'Descentes',code:'001',product:'T-shirt',color:'Blanc',tint:'#ffffff',sizes:'S',price:'4.50'};
test('Legacy quantity defaults to one and quantities are validated',()=>{
 assert.equal(kimballQuantity(row),1);
 assert.ok(validKimballs([row,{...row,quantity:24}]));
 assert.ok(!validKimballs([{...row,quantity:-1}]));
 assert.ok(!validKimballs([{...row,quantity:1.5}]));
});
test('Retail value uses cents and flags missing prices',()=>{
 assert.equal(kimballCents({...row,quantity:24}),10800);
 assert.deepEqual(kimballTotals([{...row,quantity:24},{...row,price:'',quantity:2},row]),{quantity:27,cents:11250,missing:1});
});
