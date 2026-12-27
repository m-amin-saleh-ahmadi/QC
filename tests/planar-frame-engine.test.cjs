'use strict';
const assert=require('node:assert/strict');
require('../assets/js/masa-planar-frame-engine.js');
const E=globalThis.MASAPlanarFrameEngine;
assert.ok(E&&E.version==='1.0.0');
const result=E.analyze2DFrame({
 nodes:[{id:'A',x_m:0,y_m:0,restraints:[true,true,true]},{id:'B',x_m:3,y_m:0,restraints:[false,false,false]}],
 elements:[{id:'AB',i:'A',j:'B',elasticModulus_GPa:200,area_m2:0.01,inertia_m4:8e-6}],
 nodalLoads:[{nodeId:'B',fx_kN:0,fy_kN:-10,moment_kNm:0}]
});
const b=result.nodes.find(n=>n.id==='B'),a=result.nodes.find(n=>n.id==='A');
assert.ok(Math.abs(b.uy_m-(-0.05625))<1e-9);
assert.ok(Math.abs(b.rotation_rad-(-0.028125))<1e-9);
assert.ok(Math.abs(a.reactionFy_kN-10)<1e-9);
assert.ok(Math.abs(a.reactionMz_kNm-30)<1e-9);
assert.throws(()=>E.analyze2DFrame({nodes:[{id:'A',x_m:0,y_m:0,restraints:[false,false,false]},{id:'B',x_m:3,y_m:0,restraints:[false,false,false]}],elements:[{id:'AB',i:'A',j:'B',elasticModulus_GPa:200,area_m2:.01,inertia_m4:8e-6}]}),/Singular/);
assert.throws(()=>E.analyze2DFrame({nodes:[{id:'A',x_m:0,y_m:0,restraints:[true,true,true]},{id:'B',x_m:0,y_m:0,restraints:[false,false,false]}],elements:[{id:'AB',i:'A',j:'B',elasticModulus_GPa:200,area_m2:.01,inertia_m4:8e-6}]}),/greater than zero/);
console.log('PASS: 2D planar-frame direct-stiffness benchmark and stability guards.');
