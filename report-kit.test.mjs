import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
import './report-kit.js';
const R=globalThis.ReportKit;
const spec=()=>globalThis.FieldworkReports(M.seed('2026-12-31'),M);
test('inclusive date bounds, state and group filters, validation',()=>{
 const rows=[{date:'2026-01-01',status:'Due',group:'a',cells:['Alpha',1]},{date:'2026-01-02',status:'Done',group:'b',cells:['Beta',2]},{date:'2026-01-03',status:'Due',group:'a',cells:['Gamma',3]}];
 assert.deepEqual(R.filtered(rows,{from:'2026-01-01',to:'2026-01-02'}),rows.slice(0,2));
 assert.deepEqual(R.filtered(rows,{from:'2026-01-01',to:'2026-01-03',status:'Due',group:'a',search:'gamma'}),[rows[2]]);
 assert.throws(()=>R.filtered(rows,{from:'2026-02-30'}),/valid/);
 assert.throws(()=>R.filtered(rows,{from:'2026-02-02',to:'2026-02-01'}),/valid/);
 assert.equal(R.filtered(rows,{from:'2027-01-01'}).length,0);
});
test('CSV escapes quotes, delimiters, leading whitespace formulas and integer paise',()=>{
 const out=R.csv(['Name','Note','INR paise'],[{cells:['  =1+1','a,"b"\nline',12345]},{cells:['+cmd','@bad',0]},{cells:['-x','\tbad',-1]}]);
 assert.ok(out.includes('"\'  =1+1"'));assert.ok(out.includes('"a,""b""\nline"'));assert.ok(out.includes('"12345"'));assert.ok(out.includes('"\'+cmd"'));assert.ok(out.includes('"\'@bad"'));assert.ok(out.includes('"\'-x"'));assert.ok(out.includes('"\'\tbad"'));assert.ok(out.includes('"-1"'));assert.ok(R.currency(12345).includes('123.45'));
});
test('all domain report datasets have real ISO dates and rows matching visible headers',()=>{
 const c=spec();for(const s of c.datasets){for(const r of s.rows){assert.ok(R.dateOK(r.date),s.id);assert.equal(r.cells.length,s.headers.length,s.id)}assert.equal(R.filtered(s.rows).length,s.rows.length);assert.ok(R.csv(s.headers,R.filtered(s.rows)).endsWith('\r\n'))}
 const time=c.datasets.find(x=>x.id==='time');const invoices=c.datasets.find(x=>x.id==='invoices');assert.equal(time.rows.length,M.seed('2026-12-31').entries.length);assert.equal(invoices.rows[0].cells[5],13000);assert.ok(invoices.headers.at(-1).includes('INR paise'));
});
