'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const js=fs.readFileSync('thickness-mapping.js','utf8');
const html=fs.readFileSync('thickness-mapping.html','utf8');
new vm.Script(js,{filename:'thickness-mapping.js'});
assert.match(js,/function interp\(/);
assert.match(js,/function makeSvg\(/);
assert.match(js,/function exportPng\(/);
assert.match(js,/IDW visualization/);
assert.match(js,/BELOW MIN/);
assert.match(html,/data-fa/);
assert.match(js,/faceFilter/);
assert.match(js,/cyclic=false/);
assert.match(js,/latest\.allPts/);
console.log('Thickness mapping syntax and feature-contract checks: PASS');
assert.match(js,/function interp\(x,y,pts,cyclic=false,scaleX=1,scaleY=1\)/);
assert.match(js,/const q=1\/dist2/);
assert.match(js,/Select one profile face at a time/);
assert.match(js,/duplicate coordinate on face/);

assert.ok(js.includes("typeof v==='string'"));
\n
assert.match(html,/id="shareNetwork"/,'QC DFT share control missing');
assert.match(html,/masa-federation-bridge\.js/,'QC DFT page does not load federation bridge');
assert.match(js,/masa:result-ready/,'QC DFT result event missing');
assert.match(js,/source_site:'qc'/,'QC source identity missing');
assert.match(js,/visualization:'IDW contour; not measurement data'/,'QC exchange must distinguish interpolation from readings');
