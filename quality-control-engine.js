'use strict';
/* M.A.S.A. QC multidisciplinary field calculation engine.
 * SI-first; transparent assumptions; preliminary estimates only.
 */
(function(root){
  const rhoSteel=7850, rhoConcrete=2400;
  const defs={
    concreteVolume:{name:'Concrete volume & order quantity',group:'Concrete',formula:'V = L × W × H; V_order = V × (1 + waste%)',fields:[['length','Length L (m)',1],['width','Width W (m)',1],['thickness','Depth / thickness H (m)',0.2],['waste','Waste allowance (%)',5]],run:v=>{const net=v.length*v.width*v.thickness;return {net_m3:net,order_m3:net*(1+v.waste/100)}}},
    concreteWaterCement:{name:'Concrete water–cement ratio',group:'Concrete',formula:'w/c = water mass / cement mass',fields:[['water','Water (L ≈ kg)',180],['cement','Cement (kg)',360]],run:v=>({water_cement_ratio:v.water/v.cement,water_l:v.water,cement_kg:v.cement})},
    rebarMass:{name:'Reinforcement mass & lap allowance',group:'Reinforcement',formula:'m′ ≈ d²/162 kg/m; M = m′ × L × n × (1 + lap%)',fields:[['diameter','Bar diameter (mm)',16],['length','Net bar length (m)',12],['quantity','Number of bars',20],['lap','Lap allowance (%)',5]],run:v=>{const unit=v.diameter*v.diameter/162, total=v.length*v.quantity*(1+v.lap/100);return {unit_kg_m:unit,adjusted_length_m:total,total_mass_kg:unit*total}}}, 
    steelPlateMass:{name:'Steel plate mass',group:'Steel & fabrication',formula:'m = L × W × t × ρ; ρsteel = 7,850 kg/m³ (nominal)',fields:[['length','Length (m)',2],['width','Width (m)',1],['thickness','Thickness (mm)',10],['density','Density (kg/m³)',7850]],run:v=>({volume_m3:v.length*v.width*v.thickness/1000,mass_kg:v.length*v.width*v.thickness/1000*v.density})},
    weldHeatInput:{name:'Welding heat input',group:'Welding & NDT',formula:'H (kJ/mm) = η × V × I × 60 / (travel speed mm/min × 1,000)',fields:[['voltage','Arc voltage (V)',24],['current','Welding current (A)',180],['speed','Travel speed (mm/min)',180],['efficiency','Process thermal efficiency η',0.8]],run:v=>({heat_input_kj_mm:v.efficiency*v.voltage*v.current*60/(v.speed*1000),electrical_power_w:v.voltage*v.current,efficiency:v.efficiency})},
    weldConsumable:{name:'Weld metal / consumable estimate',group:'Welding & NDT',formula:'m = A × L × ρ / 10⁶ / ηd; A in mm², L in mm, ρ in kg/m³, ηd deposition efficiency',fields:[['area','Weld cross-section area (mm²)',40],['length','Total weld length (mm)',5000],['density','Deposited metal density (kg/m³)',7850],['efficiency','Deposition efficiency (0–1)',0.65]],run:v=>({deposited_metal_kg:v.area*v.length*v.density/1e9,consumable_kg:v.area*v.length*v.density/1e9/v.efficiency})},
    boltTorque:{name:'Preliminary bolt torque estimate',group:'Steel & fabrication',formula:'T = K × F × d; F in N, d in m, T in N·m',fields:[['preload','Target preload (kN)',80],['diameter','Nominal bolt diameter (mm)',20],['factor','Nut factor K (project / lubricant dependent)',0.2]],run:v=>({torque_nm:v.factor*v.preload*1000*v.diameter/1000,preload_kn:v.preload,nut_factor:v.factor,note:'Torque is an indirect and friction-sensitive preload estimate; use the approved bolting procedure and calibrated equipment.'})},
    cuttingKerf:{name:'Thermal cutting kerf loss',group:'Steel & fabrication',formula:'Vloss = kerf × thickness × cut length; mm³ → m³',fields:[['kerf','Kerf width (mm)',2],['thickness','Plate thickness (mm)',12],['length','Total cut length (m)',10],['density','Material density (kg/m³)',7850]],run:v=>{const vol=v.kerf*v.thickness*v.length*1000/1e9;return {kerf_loss_volume_m3:vol,estimated_mass_loss_kg:vol*v.density}}}, 
    ndtExtent:{name:'NDT examination extent',group:'Welding & NDT',formula:'Examination extent (%) = inspected length / total weld length × 100',fields:[['total','Total weld length (m)',120],['inspected','Inspected length (m)',30]],run:v=>({extent_percent:100*v.inspected/v.total,remaining_unexamined_m:v.total-v.inspected})},
    concreteCement:{name:'Cement requirement from water–cement ratio',group:'Concrete',formula:'Cement mass (kg) = water mass (kg) / specified w/c ratio',fields:[['water','Mix water (L ≈ kg)',175],['ratio','Specified water–cement ratio',0.45],['volume','Batch volume (m³)',1]],run:v=>({cement_kg:v.water/v.ratio,water_kg:v.water,batch_volume_m3:v.volume,cement_kg_per_m3:v.water/v.ratio/v.volume})}
,    concreteStrength:{name:'Concrete compressive strength from cylinder test',group:'Concrete',formula:'f′c = P / A; P in N, A = πD²/4 in mm²; result in MPa',fields:[['load','Failure load (kN)',650],['diameter','Cylinder diameter (mm)',150]],run:v=>({compressive_strength_mpa:v.load*1000/(Math.PI*v.diameter*v.diameter/4),loaded_area_mm2:Math.PI*v.diameter*v.diameter/4})},
    concreteStrengthStats:{name:'Concrete strength sample statistics (n = 3)',group:'Concrete',formula:'Mean = Σxi/n; s = √[Σ(xi − mean)²/(n − 1)]; CV = 100s/mean',fields:[['x1','Specimen 1 strength (MPa)',32],['x2','Specimen 2 strength (MPa)',34],['x3','Specimen 3 strength (MPa)',33]],run:v=>{const a=[v.x1,v.x2,v.x3],mean=a.reduce((x,y)=>x+y,0)/3,sd=Math.sqrt(a.reduce((x,y)=>x+(y-mean)**2,0)/2);return {mean_mpa:mean,sample_standard_deviation_mpa:sd,coefficient_of_variation_percent:100*sd/mean,min_mpa:Math.min(...a),max_mpa:Math.max(...a)}}},
    aggregateMoisture:{name:'Aggregate moisture correction',group:'Concrete',formula:'Wet batch mass = dry mass × (1 + MC); free water = dry mass × (MC − absorption)',fields:[['dryMass','Oven-dry aggregate mass (kg)',1000],['moisture','Measured total moisture (%)',5],['absorption','Aggregate absorption (%)',1],['water','Design batch water (kg)',180]],run:v=>{const free=v.dryMass*(v.moisture-v.absorption)/100;return {wet_aggregate_batch_kg:v.dryMass*(1+v.moisture/100),free_surface_water_kg:free,corrected_added_water_kg:v.water-free,water_adjustment_kg:-free}}},
    pipeHoopStress:{name:'Thin-wall pipe hoop stress screening',group:'Mechanical & piping',formula:'σh = P × D / (2t); P in MPa, D and t in mm; thin-wall screening only',fields:[['pressure','Internal pressure (MPa)',2],['diameter','Outside / mean diameter (mm)',508],['thickness','Wall thickness (mm)',10]],run:v=>({hoop_stress_mpa:v.pressure*v.diameter/(2*v.thickness),diameter_to_thickness_ratio:v.diameter/v.thickness,note:'Thin-wall screening equation only; does not include code factors, corrosion allowance, weld efficiency, loads or design margins.'})},
    hydrotestPressure:{name:'Hydrostatic test pressure multiplier',group:'Mechanical & piping',formula:'Ptest = Pdesign × specified test multiplier',fields:[['design','Design pressure (MPa)',1.6],['factor','Project / code test multiplier',1.5]],run:v=>({test_pressure_mpa:v.design*v.factor,design_pressure_mpa:v.design,multiplier:v.factor,note:'Use the governing piping / vessel code and temperature correction. This multiplier is not a universal acceptance criterion.'})}
  };
  function calculate(id,values){
 const d=defs[id];if(!d)throw Error('Unknown calculation');
 if(!values||typeof values!=='object')throw Error('Calculation inputs must be an object.');
 const v={};
 for(const [k,label,defaultValue] of d.fields){const n=Number(values[k]??defaultValue);if(!Number.isFinite(n))throw Error('Invalid numeric input: '+label);v[k]=n;}
 for(const [k,label] of d.fields)if(v[k]<0)throw Error(label+' cannot be negative.');
 const requirePositive=(keys,label)=>{if(keys.some(k=>v[k]<=0))throw Error(label+' must be greater than zero.');};
 if(id==='concreteVolume')requirePositive(['length','width','thickness'],'Concrete dimensions');
 if(id==='concreteWaterCement')requirePositive(['water','cement'],'Water and cement');
 if(id==='rebarMass')requirePositive(['diameter','length','quantity'],'Rebar dimensions and quantity');
 if(id==='steelPlateMass')requirePositive(['length','width','thickness','density'],'Plate dimensions and density');
 if(id==='weldHeatInput'){requirePositive(['speed','voltage','current','efficiency'],'Welding inputs');if(v.efficiency>1)throw Error('Thermal efficiency must be in (0,1].');}
 if(id==='weldConsumable'){requirePositive(['area','length','density','efficiency'],'Weld metal inputs');if(v.efficiency>1)throw Error('Deposition efficiency must be in (0,1].');}
 if(id==='boltTorque')requirePositive(['preload','diameter','factor'],'Preload, diameter and nut factor');
 if(id==='cuttingKerf')requirePositive(['kerf','thickness','length','density'],'Kerf, thickness, length and density');
 if(id==='ndtExtent'&&(!v.total||v.inspected>v.total))throw Error('Total length must be positive and inspected length cannot exceed it.');
 if(id==='concreteCement')requirePositive(['water','ratio','volume'],'Water, w/c ratio and batch volume');
 if(id==='concreteStrength')requirePositive(['load','diameter'],'Concrete test load and diameter');
 if(id==='concreteStrengthStats')requirePositive(['x1','x2','x3'],'Concrete specimen strengths');
 if(id==='aggregateMoisture')requirePositive(['dryMass','water'],'Oven-dry aggregate mass and design water');
 if(id==='pipeHoopStress'){requirePositive(['pressure','diameter','thickness'],'Pipe pressure, diameter and thickness');if(v.diameter/v.thickness<20)throw Error('Thin-wall screening requires D/t ≥ 20; use a thick-wall model otherwise.');}
 if(id==='hydrotestPressure')requirePositive(['design','factor'],'Design pressure and test multiplier');
 const result=d.run(v);
 for(const [k,x] of Object.entries(result))if(typeof x==='number'&&!Number.isFinite(x))throw Error('Calculation produced a non-finite result: '+k);
 return result;
}
  root.MASAQualityEngine={defs,calculate};
})(typeof globalThis!=='undefined'?globalThis:window);
