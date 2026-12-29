'use strict';
const assert=require('node:assert/strict');
require('../coating-engine.js');require('../engineering-calculators.js');
const E=globalThis.MASACoatingEngine;
const close=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<=t,String(a)+' != '+String(b));
assert.equal(E.calculators.length,49);
let r=E.calculate('pipearea',{od:0.3,id:0.26,length:12});close(r.external,Math.PI*0.3*12);
r=E.calculate('tankroofcone',{diameter:20,rise:1});close(r.area,Math.PI*10*Math.hypot(10,1));
r=E.calculate('frustumarea',{r1:1,r2:2,height:2});close(r.lateralArea,Math.PI*3*Math.hypot(2,1));
r=E.calculate('abrasivebalance',{issued:1000,recovered:700,reject:200});close(r.unaccounted,100);
r=E.calculate('mixvs',{va:4,vsa:70,vb:1,vsb:40});close(r.mixedVS,64);
r=E.calculate('corrosionrate',{initial:12,final:11.6,years:2});close(r.corrosionRate,0.2);
r=E.calculate('remaininglife',{actual:9.5,minimum:7,rate:0.25});close(r.remainingLife,10);
r=E.calculate('adhesionstats',{readings:'7,8,9',minimum:5});close(r.mean,8);assert.equal(r.allMeetMinimum,true);
r=E.calculate('dftuniformity',{readings:'400,500,600',min:350,max:650});assert.equal(r.allWithinLimits,true);close(r.range,200);
r=E.calculate('repairpaint',{area:10,dft:200,vs:50,loss:25});close(r.required,5);
assert.throws(()=>E.calculate('pipearea',{od:0.2,id:0.25,length:5}));
assert.throws(()=>E.calculate('remaininglife',{actual:6,minimum:7,rate:0.2}));

r=E.calculate('dewmargin',{temp:-5,rh:80,surface:0});assert.ok(Number.isFinite(r.dewPoint));
assert.throws(()=>E.calculate('dewmargin',{temp:-46,rh:80,surface:0}),/between/);
assert.throws(()=>E.calculate('adhesionstats',{readings:'7,NaN,8',minimum:5}),/non-numeric/);
assert.throws(()=>E.calculate('dftuniformity',{readings:'400,-1,500',min:300,max:600}),/negative/);
assert.throws(()=>E.calculate('samplearea',{area:100,unitarea:10,samples:2.5}),/integer/);
assert.throws(()=>E.calculate('corrosionrate',{initial:12,final:11,years:0}));


r=E.calculate('roughpaint',{area:100,coats:2,dft:150,vs:60,kr:1.1,te:80,residue:1});
close(r.ideal,50);close(r.adjusted,69.75);
r=E.calculate('mixvs',{va:4,vsa:70,vb:1,vsb:40});close(r.mixedVS,64);
r=E.calculate('blastmediaflow',{feed:10,hours:2,util:75});close(r.shiftMass,900);
r=E.calculate('nozzlewear',{new:6.5,current:7.15});close(r.wearPct,10);close(r.areaRatio,1.21);
assert.throws(()=>E.calculate('coverage',{vs:60,dft:0}),/DFT/);
assert.throws(()=>E.calculate('wft',{dft:100,vs:0}),/Volume solids/);
assert.throws(()=>E.calculate('dft',{wft:0,vs:60}),/WFT/);
assert.throws(()=>E.calculate('salt',{conc:10,vol:0,area:.001}),/Extraction volume/);
assert.throws(()=>E.calculate('mixvs',{va:4,vsa:105,vb:1,vsb:40}),/volume solids/);
assert.throws(()=>E.calculate('roughpaint',{area:100,coats:1.5,dft:150,vs:60,kr:1.1,te:80,residue:1}),/positive integer/);
assert.throws(()=>E.calculate('roughpaint',{area:100,coats:2,dft:150,vs:60,kr:1.1,te:0,residue:1}),/transfer efficiency/);
assert.throws(()=>E.calculate('blastmediaflow',{feed:10,hours:2,util:101}),/cannot exceed/);
assert.throws(()=>E.calculate('nozzlewear',{new:7,current:6.5}),/smaller than its new-orifice/);

console.log('Engineering extension tests passed: '+E.calculators.length+' calculators.');
