'use strict';
const assert=require('node:assert/strict');
const D=require('../materials/advanced-mcda.js');
const criteria=[
{id:'coverage',name:'Coverage',type:'benefit',weight:0.25},
{id:'durability',name:'Durability',type:'benefit',weight:0.3},
{id:'cost',name:'Lifecycle cost',type:'cost',weight:0.25},
{id:'voc',name:'VOC',type:'cost',weight:0.2}
];
const alternatives=[
{id:'epoxy',gate:'pass',evidence:'QA-REP-001',values:{coverage:8,durability:15,cost:120,voc:220}},
{id:'polyurethane',gate:'pass',evidence:'QA-REP-002',values:{coverage:10,durability:12,cost:145,voc:180}},
{id:'zinc',gate:'pass',evidence:'QA-REP-003',values:{coverage:7,durability:18,cost:160,voc:250}},
{id:'unknown',gate:'unknown',values:{coverage:12,durability:20,cost:90,voc:100}}
];
const result=D.analyze({criteria,alternatives},{vikorV:.5,thresholds:{coverage:{q:0,p:2,v:4},durability:{q:0,p:2,v:4},cost:{q:0,p:20,v:40},voc:{q:0,p:30,v:60}}});
assert.deepEqual(result.eligible,['epoxy','polyurethane','zinc']);
assert.equal(result.excluded.length,1);
for(const method of ['TOPSIS','PROMETHEE_II','VIKOR','ELECTRE_III','MULTIMOORA'])assert.equal(result.methods[method].length,3);
assert.equal(result.paretoFronts[0].includes('unknown'),false);
const c=D.coatingMath({area:100,dft:200,volumeSolids:50,lossPct:20,coats:2});
assert.equal(c.theoreticalL,80);assert.equal(c.orderL,100);assert.equal(c.wft,400);
const a=D.abrasiveMath({area:100,rate:15,reservePct:10});assert.equal(a.netKg,1500);assert.ok(Math.abs(a.orderKg-1650)<1e-9);
assert.throws(()=>D.analyze({criteria,alternatives:[alternatives[0],alternatives[3]]}),/At least two alternatives/);\nconst noEvidence={...alternatives[1],evidence:''};assert.throws(()=>D.analyze({criteria,alternatives:[alternatives[0],noEvidence]}),/At least two alternatives/);
assert.throws(()=>D.coatingMath({area:100,dft:200,volumeSolids:0}),/positive/);
assert.throws(()=>D.abrasiveMath({area:-1,rate:2}),/positive/);
console.log('Advanced coating MCDA regression tests: PASS (5 ranking methods, Pareto fronts, hard gates, coating and abrasive quantities).');
