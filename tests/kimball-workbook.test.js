import test from 'node:test';
import assert from 'node:assert/strict';
import {buildKimballWorkbook} from '../src/kimballWorkbook.js';
test('XLSX contains workbook and worksheet with safe literal values',async()=>{
 const blob=buildKimballWorkbook([['Kimball','Produit'],['001234','A & B < C'],['=1+1','Été']]);
 const bytes=new Uint8Array(await blob.arrayBuffer()),view=new DataView(bytes.buffer),decoder=new TextDecoder(),files=new Map();
 let pos=0;
 while(view.getUint32(pos,true)===0x04034b50){
  const size=view.getUint32(pos+18,true),nameLen=view.getUint16(pos+26,true),extra=view.getUint16(pos+28,true);
  const name=decoder.decode(bytes.slice(pos+30,pos+30+nameLen)),start=pos+30+nameLen+extra;
  files.set(name,decoder.decode(bytes.slice(start,start+size)));pos=start+size;
 }
 assert.equal(files.size,5);
 assert.equal(view.getUint32(pos,true),0x02014b50);
 assert.equal(view.getUint32(bytes.length-22,true),0x06054b50);
 assert.equal(view.getUint32(bytes.length-6,true),pos);
 assert.ok(files.has('[Content_Types].xml'));
 assert.ok(files.has('xl/workbook.xml'));
 const sheet=files.get('xl/worksheets/sheet1.xml');
 assert.match(sheet,/t="inlineStr"/);
 assert.ok(sheet.includes('001234'));
 assert.ok(sheet.includes('A &amp; B &lt; C'));
 assert.ok(sheet.includes('=1+1'));
 assert.ok(!sheet.includes('<f>'));
 assert.ok(sheet.includes('Été'));
});
