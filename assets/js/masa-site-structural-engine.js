(function(root){
'use strict';
const finite=(x,k)=>{if(!Number.isFinite(x))throw new Error(k+' must be a finite number.');return x;};
const positive=(x,k)=>{finite(x,k);if(x<=0)throw new Error(k+' must be greater than zero.');return x;};
const nonnegative=(x,k)=>{finite(x,k);if(x<0)throw new Error(k+' must be zero or greater.');return x;};
const rad=d=>d*Math.PI/180;
const api={
 version:'1.0.0',
 effectiveStress({depth,waterTable,gammaDry,gammaSat,gammaWater=9.80665}){
  positive(depth,'Depth');nonnegative(waterTable,'Water-table depth');positive(gammaDry,'Dry unit weight');positive(gammaSat,'Saturated unit weight');positive(gammaWater,'Water unit weight');
  const z=depth,zw=waterTable,above=Math.min(z,zw),below=Math.max(0,z-zw);
  const total=gammaDry*above+gammaSat*below,u=gammaWater*below;
  return {totalVerticalStress_kPa:total,poreWaterPressure_kPa:u,effectiveVerticalStress_kPa:total-u,aboveWater_m:above,belowWater_m:below,assumptions:'Hydrostatic groundwater; piecewise constant dry and saturated unit weights; no capillary suction or artesian pressure.'};
 },
 boussinesqPointLoad({load_kN,depth_m,radialDistance_m}){
  positive(load_kN,'Point load');positive(depth_m,'Depth');nonnegative(radialDistance_m,'Radial distance');
  const m=radialDistance_m/depth_m,stress=3*load_kN/(2*Math.PI*depth_m*depth_m)/Math.pow(1+m*m,2.5);
  return {verticalStressIncrease_kPa:stress,assumptions:'Boussinesq elastic, homogeneous, isotropic, semi-infinite, linear-elastic half-space; vertical point load at ground surface.'};
 },
 meyerhofStripBearing({width_m,embedment_m,cohesion_kPa=0,unitWeight_kN_m3,frictionAngle_deg,factorOfSafety=3}){
  positive(width_m,'Footing width');nonnegative(embedment_m,'Embedment depth');nonnegative(cohesion_kPa,'Cohesion');positive(unitWeight_kN_m3,'Soil unit weight');finite(frictionAngle_deg,'Friction angle');positive(factorOfSafety,'Factor of safety');
  if(frictionAngle_deg<0||frictionAngle_deg>=45)throw new Error('Friction angle must be in [0,45) degrees for this screening model.');
  const p=rad(frictionAngle_deg),Nq=Math.exp(Math.PI*Math.tan(p))*Math.pow(Math.tan(Math.PI/4+p/2),2);
  const Nc=frictionAngle_deg===0?5.14:(Nq-1)/Math.tan(p),Ngamma=frictionAngle_deg===0?0:(Nq-1)*Math.tan(1.4*p);
  const qult=cohesion_kPa*Nc+unitWeight_kN_m3*embedment_m*Nq+0.5*unitWeight_kN_m3*width_m*Ngamma;
  const qnet=qult-unitWeight_kN_m3*embedment_m,qnetAllow=qnet/factorOfSafety;
  return {Nq,Nc,Ngamma,grossUltimate_kPa:qult,netUltimate_kPa:qnet,netAllowable_kPa:qnetAllow,grossAllowable_kPa:qnetAllow+unitWeight_kN_m3*embedment_m,assumptions:'Meyerhof-style bearing factors for a strip footing in homogeneous soil under vertical concentric load, general shear and level ground. No groundwater, shape, inclination, eccentricity, slope, layering, settlement, seismic or cyclic corrections.'};
 },
 primaryConsolidation({layerThickness_m,initialVoidRatio,compressionIndex,recompressionIndex,initialEffectiveStress_kPa,stressIncrease_kPa,preconsolidationStress_kPa}){
  positive(layerThickness_m,'Layer thickness');nonnegative(initialVoidRatio,'Initial void ratio');nonnegative(compressionIndex,'Compression index');nonnegative(recompressionIndex,'Recompression index');positive(initialEffectiveStress_kPa,'Initial effective stress');nonnegative(stressIncrease_kPa,'Stress increase');positive(preconsolidationStress_kPa,'Preconsolidation stress');
  if(compressionIndex===0&&recompressionIndex===0)throw new Error('At least one compression index must be greater than zero.');
  if(stressIncrease_kPa===0)return {primaryConsolidationSettlement_mm:0,finalEffectiveStress_kPa:initialEffectiveStress_kPa,assumptions:'One-dimensional primary consolidation using a piecewise e-log10(σ′) model; zero applied stress increment.'};
  const s0=initialEffectiveStress_kPa,sf=s0+stressIncrease_kPa,sp=preconsolidationStress_kPa;
  let deltaE=0,regime='';
  if(sf<=sp){deltaE=recompressionIndex*Math.log10(sf/s0);regime='recompression';}
  else if(s0<sp){deltaE=recompressionIndex*Math.log10(sp/s0)+compressionIndex*Math.log10(sf/sp);regime='recompression then virgin compression';}
  else{deltaE=compressionIndex*Math.log10(sf/s0);regime='virgin compression';}
  return {primaryConsolidationSettlement_mm:layerThickness_m*deltaE/(1+initialVoidRatio)*1000,finalEffectiveStress_kPa:sf,voidRatioChange:deltaE,compressionRegime:regime,assumptions:'Ultimate primary consolidation only; uniform stress increment and representative layer parameters. Excludes time-rate/Cv, secondary compression, stress distribution, staged loading, drainage boundaries and spatial variability.'};
 },
 immediateCircularSettlement({contactPressure_kPa,radius_m,elasticModulus_kPa,poissonRatio}){
  positive(contactPressure_kPa,'Contact pressure');positive(radius_m,'Footing radius');positive(elasticModulus_kPa,'Elastic modulus');finite(poissonRatio,'Poisson ratio');
  if(poissonRatio<0||poissonRatio>=0.5)throw new Error('Poisson ratio must be in [0,0.5).');
  const settlement=2*contactPressure_kPa*radius_m*(1-poissonRatio*poissonRatio)/elasticModulus_kPa;
  return {immediateSettlement_mm:settlement*1000,assumptions:'Flexible circular footing, center settlement at ground surface, homogeneous isotropic linear-elastic half-space. Excludes embedment, rigidity, layered soil, stress distribution, consolidation, creep and groundwater effects.'};
 },
 rankineActiveEarthPressure({height_m,unitWeight_kN_m3,frictionAngle_deg,surcharge_kPa=0}){
  positive(height_m,'Wall height');positive(unitWeight_kN_m3,'Soil unit weight');finite(frictionAngle_deg,'Friction angle');nonnegative(surcharge_kPa,'Surcharge');
  if(frictionAngle_deg<0||frictionAngle_deg>=90)throw new Error('Friction angle must be in [0,90) degrees.');
  const s=Math.sin(rad(frictionAngle_deg)),ka=(1-s)/(1+s);
  const triangular=0.5*ka*unitWeight_kN_m3*height_m*height_m,rect=ka*surcharge_kPa*height_m;
  return {activeCoefficient_Ka:ka,soilResultant_kN_m:triangular, surchargeResultant_kN_m:rect,totalResultant_kN_m:triangular+rect,soilResultantHeight_m:height_m/3,surchargeResultantHeight_m:height_m/2,assumptions:'Rankine active state; vertical smooth wall, horizontal cohesionless backfill, drained conditions; uniform surcharge; no groundwater, seismic increment, wall friction, cohesion or compaction pressure.'};
 },
 rectangularSection({width_mm,depth_mm}){
  positive(width_mm,'Width');positive(depth_mm,'Depth');const b=width_mm/1000,h=depth_mm/1000,A=b*h,Ix=b*h**3/12,Iy=h*b**3/12;
  return {area_mm2:width_mm*depth_mm,area_m2:A,Ix_m4:Ix,Iy_m4:Iy,Sx_m3:Ix/(h/2),Sy_m3:Iy/(b/2),rx_m:Math.sqrt(Ix/A),ry_m:Math.sqrt(Iy/A),assumptions:'Solid, prismatic, homogeneous rectangle; gross section; no holes, fillets, cracking, local buckling or effective-width reductions.'};
 },
 beamUDL({span_m,load_kN_m,elasticModulus_GPa,inertia_cm4}){
  positive(span_m,'Span');nonnegative(load_kN_m,'Uniform load');positive(elasticModulus_GPa,'Elastic modulus');positive(inertia_cm4,'Second moment of area');
  const L=span_m,w=load_kN_m*1000,E=elasticModulus_GPa*1e9,I=inertia_cm4*1e-8;
  return {maxMoment_kNm:load_kN_m*L*L/8,maxShear_kN:load_kN_m*L/2,maxDeflection_mm:5*w*Math.pow(L,4)/(384*E*I)*1000,reactions_kN:load_kN_m*L/2,assumptions:'Simply supported prismatic Euler–Bernoulli beam; full-span uniform line load; linear elastic small deflection; excludes self-weight unless included in input, shear deformation, lateral torsional buckling and load combinations.'};
 },
 cantileverUDL({length_m,load_kN_m,elasticModulus_GPa,inertia_cm4}){
  positive(length_m,'Length');nonnegative(load_kN_m,'Uniform load');positive(elasticModulus_GPa,'Elastic modulus');positive(inertia_cm4,'Second moment of area');
  const L=length_m,w=load_kN_m*1000,E=elasticModulus_GPa*1e9,I=inertia_cm4*1e-8;
  return {fixedEndMoment_kNm:load_kN_m*L*L/2,fixedEndShear_kN:load_kN_m*L,freeEndDeflection_mm:w*Math.pow(L,4)/(8*E*I)*1000,assumptions:'Prismatic cantilever with full-length uniform line load; linear elastic Euler–Bernoulli theory; excludes shear deformation, stability and connection flexibility.'};
 },
 eulerBuckling({length_m,effectiveLengthFactor,elasticModulus_GPa,inertia_cm4,axialLoad_kN=0}){
  positive(length_m,'Length');positive(effectiveLengthFactor,'Effective-length factor');positive(elasticModulus_GPa,'Elastic modulus');positive(inertia_cm4,'Second moment of area');nonnegative(axialLoad_kN,'Axial load');
  const Le=length_m*effectiveLengthFactor,E=elasticModulus_GPa*1e9,I=inertia_cm4*1e-8,Pcr=Math.PI**2*E*I/(Le*Le)/1000;
  return {effectiveLength_m:Le,eulerCriticalLoad_kN:Pcr,elasticBucklingUtilization:axialLoad_kN/Pcr,assumptions:'Ideal elastic Euler column, prismatic member, concentric axial compression, ideal end restraint represented by K; excludes imperfections, residual stress, yielding, local/flexural-torsional buckling and code resistance factors.'};
 },
 windPressure({windSpeed_m_s,airDensity_kg_m3=1.225,forceCoefficient=1,area_m2}){
  positive(windSpeed_m_s,'Wind speed');positive(airDensity_kg_m3,'Air density');positive(forceCoefficient,'Force coefficient');positive(area_m2,'Projected area');
  const q=0.5*airDensity_kg_m3*windSpeed_m_s**2;
  return {velocityPressure_kPa:q/1000,force_kN:q*forceCoefficient*area_m2/1000,assumptions:'Basic dynamic pressure only, with user-supplied air density and force coefficient; not a code wind design. No terrain, height, gust, directionality, topography, internal pressure or load combinations.'};
 },
 corrosionAllowance({nominalThickness_mm,corrosionAllowance_mm,measuredThickness_mm=null}){
  positive(nominalThickness_mm,'Nominal thickness');nonnegative(corrosionAllowance_mm,'Corrosion allowance');if(measuredThickness_mm!==null)nonnegative(measuredThickness_mm,'Measured thickness');
  const designMin=nominalThickness_mm-corrosionAllowance_mm;
  return {remainingAllowance_mm:measuredThickness_mm===null?null:measuredThickness_mm-designMin,minimumScreeningThickness_mm:designMin,assumptions:'Simple arithmetic screening only; not a fitness-for-service assessment. No corrosion-rate projection, pitting, structural stress, flaw assessment or code minimum thickness.'};
 }
};
root.MASASiteStructuralEngine=Object.freeze(api);
})(typeof window!=='undefined'?window:globalThis);
