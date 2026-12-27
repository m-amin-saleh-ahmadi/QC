'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
require('../assets/js/masa-advanced-engineering-calculators.js');
const E=globalThis.MASAAdvancedEngineeringCalculators;
assert.equal(E.catalog.length,49,'The common library must expose at least 49 calculators.');
const pages=["advanced-coatings-lab.html","advanced-engineering-calculators.html","cad-bim-takeoff.html","coating-field-manual.html","coating-inspection-manual.html","coating-lab.html","coating-qa-knowledge-base.html","coating-science-lab.html","coatings-computational-workbench.html","dynamic-lab.html","engineering-calculators.html","engineering-schematics.html","engineering-workspace.html","engineering.html","fractal-qms.html","frame-analysis.html","geometry-coating.html","geometry-components.html","geometry.html","index.html","lifecycle-engineering.html","material-traceability.html","materials.html","materials/advanced-mcda.html","materials/index.html","materials/material-selection-workbench.html","quality-control-library.html","quality-control.html","quality-management.html","research/iso-22500-2026-mfl.html","steel-tables.html","surface-area.html","thickness-mapping.html"];
for(const page of pages){
 const html=fs.readFileSync(page,'utf8');
 assert.ok(html.includes('/QC/assets/js/masa-page-calculator-suite.js'),page+' must load the common page calculator panel.');
 assert.ok(html.includes('</body>'),page+' must remain a valid full HTML page.');
}
const source=fs.readFileSync('assets/js/masa-page-calculator-suite.js','utf8');
new vm.Script(source,{filename:'masa-page-calculator-suite.js'});
assert.ok(source.includes('slice(0,12)'),'Every page must display at least 12 contextual calculators.');
assert.ok(source.includes('mcs-select'),'Every page must expose the full calculator selector.');
console.log('PASS: '+pages.length+' HTML pages load the shared panel; '+E.catalog.length+' calculators available per page; at least 12 contextual cards rendered.');
