import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createDemo} from '../src/domain.js';
import {renderKimballReport} from '../src/kimballReport.js';
test('Printable Kimball report includes plan and literal product details',()=>{
 const dom=new JSDOM('<!doctype html><html><head></head><body></body></html>');
 const project=createDemo();project.items[0].kimballs=[{group:'Descentes',code:'001234',product:'<script>test</script>',color:'Blanc',sizes:'XS, S',price:'4.50'}];
 let printed=false;
 renderKimballReport(dom.window.document,project,{toDataURL:()=> 'data:image/png;base64,AA=='},()=>{printed=true;});
 const doc=dom.window.document;
 assert.equal(doc.querySelector('tbody tr').cells[3].textContent,'001234');
 assert.equal(doc.querySelector('tbody tr').cells[4].textContent,'<script>test</script>');
 assert.equal(doc.querySelectorAll('script').length,0);
 assert.ok(doc.querySelector('img'));
 doc.querySelector('button').click();assert.ok(printed);
 dom.window.close();
});
