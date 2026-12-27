'use strict';
const assert=require('node:assert/strict');
require('../assets/js/masa-site-structural-engine.js');
const E=globalThis.MASASiteStructuralEngine;
assert.ok(E&&E.version);
let r=E.effectiveStress({depth:10,waterTable:4,gammaDry:18,gammaSat:20});
assert.ok(Math.abs(r.totalVerticalStress_kPa-192)<1e-9);
assert.ok(Math.abs(r.poreWaterPressure_kPa-58.8399)<0.01);
assert.ok(Math.abs(r.effectiveVerticalStress_kPa-133.1601)<0.02);
r=E.boussinesqPointLoad({load_kN:1000,depth_m:5,radialDistance_m:0});
assert.ok(Math.abs(r.verticalStressIncrease_kPa-19.098593)<1e-5);
r=E.meyerhofStripBearing({width_m:2,embedment_m:1,cohesion_kPa:0,unitWeight_kN_m3:18,frictionAngle_deg:30,factorOfSafety:3});
assert.ok(r.grossUltimate_kPa>0&&r.grossAllowable_kPa>0&&r.Nq>1);
r=E.primaryConsolidation({layerThickness_m:3,initialVoidRatio:0.8,compressionIndex:0.3,recompressionIndex:0.05,initialEffectiveStress_kPa:100,stressIncrease_kPa:200,preconsolidationStress_kPa:150});
assert.ok(Math.abs(r.primaryConsolidationSettlement_mm-165.189269419964)<1);
r=E.immediateCircularSettlement({contactPressure_kPa:150,radius_m:1.5,elasticModulus_kPa:20000,poissonRatio:0.3});
assert.ok(Math.abs(r.immediateSettlement_mm-20.475)<1e-9);
r=E.rankineActiveEarthPressure({height_m:6,unitWeight_kN_m3:18,frictionAngle_deg:30,surcharge_kPa:10});
assert.ok(Math.abs(r.activeCoefficient_Ka-1/3)<1e-12);
assert.ok(Math.abs(r.totalResultant_kN_m-128)<1e-9);
r=E.rectangularSection({width_mm:200,depth_mm:300});
assert.equal(r.area_mm2,60000);
assert.ok(Math.abs(r.Ix_m4-0.00045)<1e-12);
r=E.beamUDL({span_m:6,load_kN_m:10,elasticModulus_GPa:200,inertia_cm4:8000});
assert.equal(r.maxMoment_kNm,45);
assert.equal(r.maxShear_kN,30);
assert.ok(r.maxDeflection_mm>0);
r=E.cantileverUDL({length_m:2,load_kN_m:3,elasticModulus_GPa:200,inertia_cm4:1000});
assert.equal(r.fixedEndMoment_kNm,6);
assert.equal(r.fixedEndShear_kN,6);
r=E.eulerBuckling({length_m:3,effectiveLengthFactor:1,elasticModulus_GPa:200,inertia_cm4:1000,axialLoad_kN:100});
assert.ok(r.eulerCriticalLoad_kN>0&&r.elasticBucklingUtilization>0);
r=E.windPressure({windSpeed_m_s:40,area_m2:20,forceCoefficient:1.2});
assert.ok(Math.abs(r.velocityPressure_kPa-0.98)<1e-12);
assert.ok(Math.abs(r.force_kN-23.52)<1e-9);
r=E.corrosionAllowance({nominalThickness_mm:12,corrosionAllowance_mm:2,measuredThickness_mm:11});
assert.equal(r.remainingAllowance_mm,1);
r=E.corrosionAllowance({nominalThickness_mm:12,corrosionAllowance_mm:2,measuredThickness_mm:0});
assert.equal(r.remainingAllowance_mm,-10);
for(const fn of [
()=>E.effectiveStress({depth:-1,waterTable:4,gammaDry:18,gammaSat:20}),
()=>E.boussinesqPointLoad({load_kN:10,depth_m:0,radialDistance_m:0}),
()=>E.rankineActiveEarthPressure({height_m:2,unitWeight_kN_m3:18,frictionAngle_deg:90}),
()=>E.rectangularSection({width_mm:0,depth_mm:2}),
()=>E.primaryConsolidation({layerThickness_m:3,initialVoidRatio:-0.2,compressionIndex:0.3,recompressionIndex:0.05,initialEffectiveStress_kPa:100,stressIncrease_kPa:200,preconsolidationStress_kPa:150}),
()=>E.eulerBuckling({length_m:3,effectiveLengthFactor:0,elasticModulus_GPa:200,inertia_cm4:1000})
])assert.throws(fn);
console.log('PASS: site, geotechnical, structural and integrity screening regression tests.');
