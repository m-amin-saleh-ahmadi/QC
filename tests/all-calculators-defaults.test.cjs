'use strict';
const assert=require('node:assert/strict');
require('../coating-engine.js');
require('../engineering-calculators.js');
const C=globalThis.MASACoatingEngine;
require('../quality-control-engine.js');\nconst Q=globalThis.MASAQualityEngine;
const S=require('../steel-engine.js');
const finiteTree=(value,path='result')=>{
 if(typeof value==='number')assert.ok(Number.isFinite(value),path+' must be finite');
 else if(Array.isArray(value))value.forEach((v,i)=>finiteTree(v,path+'['+i+']'));
 else if(value&&typeof value==='object')for(const [k,v] of Object.entries(value))finiteTree(v,path+'.'+k);
};
for(const calc of C.calculators){
 const values=Object.fromEntries(calc.fields.map(([key,label,defaultValue])=>[key,defaultValue]));
 const result=C.calculate(calc.id,values);
 finiteTree(result,calc.id);
}
assert.equal(C.calculators.length,49);
for(const id of Object.keys(Q.defs))finiteTree(Q.calculate(id,{}),id);
for(const calc of S.calculators){
 const values=Object.fromEntries(calc.fields.map(([key,label,defaultValue])=>[key,defaultValue]));
 finiteTree(S.calculate(calc.id,values),calc.id);
}
const sectionInputs={
 plate:{width:100,thickness:10},flatbar:{width:100,thickness:10},rectangle:{width:100,height:50},
 roundbar:{diameter:20},hexbar:{af:20},chs:{od:100,thickness:5},rhs:{width:100,height:50,thickness:5},
 shs:{width:50,height:50,thickness:5},i:{height:200,flangeWidth:100,webThickness:6,flangeThickness:10},
 channel:{height:200,flangeWidth:100,webThickness:6,flangeThickness:10},
 angle:{legA:100,legB:75,thickness:8},tee:{height:150,flangeWidth:100,webThickness:6,flangeThickness:10}
};
for(const type of S.sectionTypes){
 const r=S.section(type,sectionInputs[type]);
 assert.ok(r.area_mm2>0,type+' area must be positive');
 finiteTree(r,type);
}
console.log('QC exhaustive default-vector smoke passed: '+C.calculators.length+' coating calculators, '+Object.keys(Q.defs).length+' field calculators, '+S.calculators.length+' steel calculators and '+S.sectionTypes.length+' section geometries.');
