(function(root){
'use strict';
const EPS=1e-10;
function finite(n,label){if(!Number.isFinite(n))throw new Error('Invalid numeric value: '+label);return n;}
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
function triArea(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];return .5*Math.hypot(x,y,z);}
function signedPolygonArea(points){let s=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];s+=a[0]*b[1]-b[0]*a[1];}return s/2;}
function polygonArea2D(points){return Math.abs(signedPolygonArea(points));}
function polygonPerimeter2D(points){let s=0;for(let i=0;i<points.length;i++)s+=Math.hypot(points[i][0]-points[(i+1)%points.length][0],points[i][1]-points[(i+1)%points.length][1]);return s;}
function meshMetrics(vertices,faces,scale=1){
 if(!Array.isArray(vertices)||!Array.isArray(faces)||!vertices.length||!faces.length)throw new Error('Mesh has no vertices or faces.');
 let area=0,volume6=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],edges=new Map(),edgeBalance=new Map(),triKeys=new Set(),valid=0,duplicates=0;
 const key=i=>vertices[i].map(x=>(x*scale).toFixed(7)).join(',');
 for(const p of vertices){for(let k=0;k<3;k++){const x=finite(p[k],'vertex');min[k]=Math.min(min[k],x*scale);max[k]=Math.max(max[k],x*scale);}}
 for(const f of faces){if(!Array.isArray(f)||f.length<3)continue;for(let j=1;j<f.length-1;j++){const ia=f[0],ib=f[j],ic=f[j+1];if(!vertices[ia]||!vertices[ib]||!vertices[ic])continue;const a=vertices[ia].map(x=>x*scale),b=vertices[ib].map(x=>x*scale),c=vertices[ic].map(x=>x*scale),tk=[key(ia),key(ib),key(ic)].sort().join('|');if(triKeys.has(tk))duplicates++;else triKeys.add(tk);area+=triArea(a,b,c);volume6+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);valid++;for(const [u,v] of [[ia,ib],[ib,ic],[ic,ia]]){const ku=key(u),kv=key(v),ek=ku<kv?ku+'|'+kv:kv+'|'+ku;edges.set(ek,(edges.get(ek)||0)+1);edgeBalance.set(ek,(edgeBalance.get(ek)||0)+(ku<kv?1:-1));}}}
 const counts=[...edges.values()],boundary=counts.filter(x=>x===1).length,nonmanifold=counts.filter(x=>x>2).length,closed=boundary===0&&nonmanifold===0&&counts.length>0,oriented=closed&&[...edgeBalance.values()].every(x=>x===0);
 return {area_m2:area,triangle_count:valid,duplicate_triangles:duplicates,vertex_count:vertices.length,bounds_m:{min,max,size:max.map((x,i)=>x-min[i])},closed_mesh:closed,consistently_oriented:oriented,boundary_edges:boundary,nonmanifold_edges:nonmanifold,signed_volume_m3:oriented?volume6/6:null,absolute_volume_m3:oriented?Math.abs(volume6/6):null,orientation:oriented?(volume6>=0?'positive signed orientation':'negative signed orientation'):(closed?'closed but inconsistent face winding':'not inferable (open/non-manifold mesh)')};
}
function groupMeshes(meshes,scale){return meshes.map(m=>({name:m.name||'Unnamed mesh',source:m.source||'mesh',layer:m.layer||'',vertices:m.vertices,faces:m.faces,scope:m.scope||'unclassified'})).map(m=>({name:m.name,source:m.source,layer:m.layer,scope:m.scope,...meshMetrics(m.vertices,m.faces,scale)}));}
function parseOBJ(text){
 const vertices=[],groups=[];let current={name:'OBJ default',source:'OBJ',layer:'',scope:'unclassified',faces:[]};groups.push(current);
 for(const line0 of text.split(/\r?\n/)){const line=line0.trim();if(!line||line[0]==='#')continue;const p=line.split(/\s+/),tag=p[0];
 if(tag==='v'){if(p.length<4)continue;vertices.push([Number(p[1]),Number(p[2]),Number(p[3])].map((x,i)=>finite(x,'OBJ vertex '+i)));}
 else if(tag==='o'||tag==='g'){const name=p.slice(1).join(' ')||'unnamed';if(current.faces.length||current.name!=='OBJ default'){current={name,source:'OBJ',layer:'',scope:'unclassified',faces:[]};groups.push(current);}else current.name=name;}
 else if(tag==='f'){const ids=p.slice(1).map(x=>{const n=parseInt(x.split('/')[0],10);if(!Number.isInteger(n)||n===0)throw new Error('Invalid OBJ face index.');return n>0?n-1:vertices.length+n;});if(ids.length>=3){if(ids.some(i=>i<0||i>=vertices.length))throw new Error('OBJ face references a missing vertex.');current.faces.push(ids);}}
 }
 return groups.filter(g=>g.faces.length).map(g=>{const used=[...new Set(g.faces.flat())],map=new Map(used.map((x,i)=>[x,i]));return {...g,vertices:used.map(i=>vertices[i]),faces:g.faces.map(f=>f.map(i=>map.get(i)))};});
}
function parseSTL(bufferOrText){
 if(typeof bufferOrText==='string'){
  const verts=[],faces=[];const re=/vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/gi;let m;
  while((m=re.exec(bufferOrText))!==null){verts.push([+m[1],+m[2],+m[3]]);if(verts.length%3===0)faces.push([verts.length-3,verts.length-2,verts.length-1]);}
  if(!faces.length)throw new Error('ASCII STL contains no vertex facets.');return [{name:'STL solid',source:'STL',vertices:verts,faces,scope:'unclassified'}];
 }
 let b=bufferOrText;if(typeof b==='string')return parseSTLText(b);if(!(b instanceof ArrayBuffer)||b.byteLength<84)throw new Error('STL file is too small.');
 const dv=new DataView(b),count=dv.getUint32(80,true);if(84+count*50!==b.byteLength){const decoded=new TextDecoder().decode(b);return parseSTLText(decoded);}
 const vertices=[],faces=[];for(let i=0;i<count;i++){const off=84+i*50+12,base=vertices.length;for(let j=0;j<3;j++){const q=off+j*12;vertices.push([dv.getFloat32(q,true),dv.getFloat32(q+4,true),dv.getFloat32(q+8,true)]);}faces.push([base,base+1,base+2]);}
 return [{name:'STL solid',source:'STL',vertices,faces,scope:'unclassified'}];
}
function parseDXF(text){
 const lines=text.replace(/\r/g,'').split('\n'),pairs=[];for(let i=0;i+1<lines.length;i+=2){pairs.push([Number(lines[i].trim()),lines[i+1].trim()]);}
 let inEntities=false,records=[],cur=null;for(const [code,val] of pairs){if(code===2&&val==='ENTITIES'){inEntities=true;continue;}if(inEntities&&code===0&&val==='ENDSEC'){if(cur)records.push(cur);break;}if(!inEntities)continue;if(code===0){if(cur)records.push(cur);cur={type:val,items:[]};}else if(cur)cur.items.push([code,val]);}
 const result={source:'DXF',units:'drawing units (set scale explicitly)',entities:[],meshes:[],warnings:[]};
 const get=(r,c)=>r.items.filter(x=>x[0]===c).map(x=>Number(x[1])),str=(r,c)=>{const x=r.items.find(x=>x[0]===c);return x?x[1]:'';};
 for(const r of records){const layer=str(r,8)||'0',t=r.type;
  if(t==='CIRCLE'){const rad=get(r,40)[0],area=Math.PI*rad*rad;if(rad>0)result.entities.push({type:t,layer,area_drawing_units2:area,perimeter_drawing_units:2*Math.PI*rad});}
  else if(t==='ARC'){const rad=get(r,40)[0],a=get(r,50)[0]*Math.PI/180,b=get(r,51)[0]*Math.PI/180,delta=(b-a+2*Math.PI)%(2*Math.PI);if(rad>0)result.entities.push({type:t,layer,length_drawing_units:rad*delta});}
  else if(t==='LINE'){const x1=get(r,10)[0],y1=get(r,20)[0],z1=get(r,30)[0]||0,x2=get(r,11)[0],y2=get(r,21)[0],z2=get(r,31)[0]||0;result.entities.push({type:t,layer,length_drawing_units:Math.hypot(x2-x1,y2-y1,z2-z1)});}
  else if(t==='LWPOLYLINE'){const xs=get(r,10),ys=get(r,20),bulges=get(r,42),flags=get(r,70)[0]||0,closed=(flags&1)!==0,n=Math.min(xs.length,ys.length),pts=Array.from({length:n},(_,i)=>[xs[i],ys[i]]);if(n>=2){let perimeter=0,arcCorrection=0;const segments=closed?n:n-1;for(let i=0;i<segments;i++){const j=(i+1)%n,chord=Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]),b=bulges[i]||0;if(Math.abs(b)<1e-12)perimeter+=chord;else{const theta=4*Math.atan(b),rad=chord*(1+b*b)/(4*Math.abs(b));perimeter+=rad*Math.abs(theta);arcCorrection+=Math.sign(b)*rad*rad*(theta-Math.sin(theta))/2;}}const area=closed?Math.abs(signedPolygonArea(pts)+arcCorrection):null;result.entities.push({type:t,layer,closed,vertex_count:n,area_drawing_units2:area,perimeter_drawing_units:perimeter,warning:'Bulge arcs are evaluated analytically from DXF group code 42.'});}}
  else if(t==='3DFACE'){const xs=[10,11,12,13].map(c=>get(r,c)[0]),ys=[20,21,22,23].map(c=>get(r,c)[0]),zs=[30,31,32,33].map(c=>get(r,c)[0]||0);const v=xs.map((x,i)=>[x,ys[i],zs[i]]),same=dist(v[2],v[3])<EPS;const a=triArea(v[0],v[1],v[2])+(same?0:triArea(v[0],v[2],v[3]));result.entities.push({type:t,layer,area_drawing_units2:a});}
 }
 const totals={};for(const e of result.entities){const x=totals[e.layer]||(totals[e.layer]={layer:e.layer,area_drawing_units2:0,perimeter_drawing_units:0,length_drawing_units:0,entity_count:0});x.area_drawing_units2+=e.area_drawing_units2||0;x.perimeter_drawing_units+=e.perimeter_drawing_units||0;x.length_drawing_units+=e.length_drawing_units||0;x.entity_count++;}
 result.layers=Object.values(totals);if(!result.entities.length)result.warnings.push('No supported DXF entities found. Export closed polylines, circles and 3DFACE entities from CAD.');return result;
}
function splitTop(s){const out=[];let d=0,q=false,start=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==="'" ){if(q&&s[i+1]==="'"){i++;continue;}q=!q;}if(q)continue;if(c==='(')d++;else if(c===')')d--;else if(c===','&&d===0){out.push(s.slice(start,i).trim());start=i+1;}}out.push(s.slice(start).trim());return out;}
function tuples(s){const out=[];const re=/\(([^()]*)\)/g;let m;while((m=re.exec(s))!==null){const a=m[1].split(',').map(x=>Number(x.trim()));if(a.length>=3&&a.slice(0,3).every(Number.isFinite))out.push(a.slice(0,3));}return out;}
function entityRecords(text,name){
 const re=new RegExp('#(\\d+)\\s*=\\s*'+name+'\\s*\\(','gi'),out=[];let m;
 while((m=re.exec(text))!==null){const open=re.lastIndex-1,close=balancedClose(text,open);if(close<0)continue;out.push({id:m[1],args:splitTop(text.slice(open+1,close))});re.lastIndex=close+1;}
 return out;
}
function balancedClose(text,open){let d=0,q=false;for(let i=open;i<text.length;i++){const c=text[i];if(c==="'"){if(q&&text[i+1]==="'"){i++;continue;}q=!q;}if(q)continue;if(c==='(')d++;else if(c===')'&&--d===0)return i;}return -1;}
function intTuples(s){const out=[];const re=/\(([^()]*)\)/g;let m;while((m=re.exec(s))!==null){const a=m[1].split(',').map(x=>Number(x.trim()));if(a.length>=3&&a.every(Number.isInteger))out.push(a);}return out;}
function parseIFCUnitScale(text){
 const factors={EXA:1e18,PETA:1e15,TERA:1e12,GIGA:1e9,MEGA:1e6,KILO:1e3,HECTO:1e2,DECA:1e1,DECI:1e-1,CENTI:1e-2,MILLI:1e-3,MICRO:1e-6,NANO:1e-9,PICO:1e-12,FEMTO:1e-15,ATTO:1e-18};
 for(const e of entityRecords(text,'IFCSIUNIT')){const a=e.args.map(x=>x.toUpperCase());if(a.some(x=>x.includes('.LENGTHUNIT.'))&&a.some(x=>x.includes('.METRE.'))){const prefix=(a.find(x=>Object.prototype.hasOwnProperty.call(factors,x.replace(/[.]/g,'')))||'').replace(/[.]/g,'');return {scale:factors[prefix]||1,unit:prefix?prefix.toLowerCase()+'metre':'metre',source:'IFCSIUNIT'};}}
 return null;
}
function parseIFC(text){
 const coords=new Map();for(const e of entityRecords(text,'IFCCARTESIANPOINTLIST3D')){const list=e.args.find(x=>x.trim().startsWith('('))||'';const v=tuples(list);if(v.length)coords.set(e.id,v);}
 const sets=[];
 for(const e of entityRecords(text,'IFCTRIANGULATEDFACESET')){const ref=(e.args[0]||'').match(/#(\d+)/),idx=e.args[3]||'';if(!ref||!coords.has(ref[1]))continue;const faces=intTuples(idx).map(t=>t.map(x=>x-1));if(faces.length)sets.push({name:'IFC triangulated set #'+e.id,source:'IFC4 tessellation',vertices:coords.get(ref[1]),faces,scope:'unclassified'});}
 const faceDefs=new Map();for(const e of entityRecords(text,'IFCINDEXEDPOLYGONALFACE')){const list=e.args.find(x=>x.trim().startsWith('('))||'';const f=intTuples(list)[0];if(f)faceDefs.set(e.id,f.map(x=>x-1));}
 for(const e of entityRecords(text,'IFCPOLYGONALFACESET')){const ref=(e.args[0]||'').match(/#(\d+)/),faceArg=e.args[2]||'';if(!ref||!coords.has(ref[1]))continue;const ids=[...faceArg.matchAll(/#(\d+)/g)].map(x=>x[1]),faces=ids.map(id=>faceDefs.get(id)).filter(Boolean);if(faces.length)sets.push({name:'IFC polygonal face set #'+e.id,source:'IFC4 polygonal tessellation',vertices:coords.get(ref[1]),faces,scope:'unclassified'});}
 if(!sets.length)throw new Error('No supported IfcTriangulatedFaceSet or basic IfcPolygonalFaceSet found. Export IFC4 tessellated geometry or export a mesh as OBJ/STL. IFC faceted B-rep and curved analytic surfaces are not tessellated by this offline parser.');
 return sets;
}
function parseSTEP(text){
 const coordDefs=new Map();for(const e of entityRecords(text,'COORDINATES_LIST')){const list=e.args.find(x=>x.trim().startsWith('('))||'';const v=tuples(list);if(v.length)coordDefs.set(e.id,v);}
 const sets=[];for(const e of entityRecords(text,'TRIANGULATED_FACE_SET')){const ref=(e.args.find(x=>/#\d+/.test(x))||'').match(/#(\d+)/),idx=e.args.find(x=>/^\s*\(\s*\(/.test(x));if(!ref||!coordDefs.has(ref[1])||!idx)continue;const faces=intTuples(idx).map(t=>t.map(x=>x-1));if(faces.length)sets.push({name:'STEP triangulated set #'+e.id,source:'STEP tessellated mesh',vertices:coordDefs.get(ref[1]),faces,scope:'unclassified'});}
 if(!sets.length)throw new Error('No supported tessellated COORDINATES_LIST / TRIANGULATED_FACE_SET found in STEP. Exact analytic B-rep and NURBS surfaces are not yet evaluated; export tessellated OBJ/STL or IFC4 tessellation.');
 return sets;
}
function parseCSV(text){const lines=text.trim().split(/\r?\n/);if(lines.length<2)throw new Error('CSV needs a header and at least one row.');const head=lines[0].split(',').map(x=>x.trim().toLowerCase());const names=['x1','y1','z1','x2','y2','z2','x3','y3','z3'];if(!names.every(n=>head.includes(n)))throw new Error('Triangle CSV requires x1,y1,z1,x2,y2,z2,x3,y3,z3 columns.');const at=names.map(n=>head.indexOf(n)),verts=[],faces=[];for(const line of lines.slice(1)){if(!line.trim())continue;const row=line.split(',');const base=verts.length;verts.push([0,1,2].map(j=>Number(row[at[j]])),[0,1,2].map(j=>Number(row[at[j+3]])),[0,1,2].map(j=>Number(row[at[j+6]])));faces.push([base,base+1,base+2]);}return [{name:'CSV triangle mesh',source:'CSV',vertices:verts,faces,scope:'unclassified'}];}
function parseFile(name,data){
 const ext=(name.split('.').pop()||'').toLowerCase();
 if(ext==='obj')return {format:'OBJ',meshes:parseOBJ(data)};
 if(ext==='stl')return {format:'STL',meshes:parseSTL(data)};
 if(ext==='dxf')return {format:'DXF',dxf:parseDXF(data),meshes:[]};
 if(ext==='ifc'){const units=parseIFCUnitScale(data);return {format:'IFC',meshes:parseIFC(data),unitScaleToMetre:units?units.scale:null,unitInfo:units};}
 if(ext==='step'||ext==='stp')return {format:'STEP',meshes:parseSTEP(data)};
 if(ext==='csv')return {format:'CSV',meshes:parseCSV(data)};
 throw new Error('Unsupported file extension. Supported: DXF, IFC (triangulated), STEP/STP (tessellated subset), OBJ, STL and triangle CSV.');
}
function summarize(parsed,unitScale=1){
 const meshes=groupMeshes(parsed.meshes||[],unitScale),dxf=parsed.dxf,area=dxf?dxf.entities.reduce((s,e)=>s+(e.area_drawing_units2||0)*unitScale*unitScale,0):meshes.reduce((s,m)=>s+m.area_m2,0);
 return {format:parsed.format,mesh_count:meshes.length,area_m2:area,meshes,dxf_entities:dxf?dxf.entities.length:0,dxf_layers:dxf?dxf.layers.map(x=>({...x,area_m2:x.area_drawing_units2*unitScale*unitScale,perimeter_m:x.perimeter_drawing_units*unitScale,length_m:x.length_drawing_units*unitScale})):[],warnings:dxf?dxf.warnings:[]};
}
function coatingEstimate(area,opts){const dft=Number(opts.dft_um),vs=Number(opts.volume_solids_pct)/100,eff=Number(opts.transfer_efficiency_pct)/100,loss=Number(opts.loss_pct)/100,coats=Number(opts.coats);if(!(area>=0)||!(dft>0)||!(vs>0&&vs<=1)||!(eff>0&&eff<=1)||!(loss>=0&&loss<5)||!Number.isInteger(coats)||coats<1||coats>20)throw new Error('Check area, DFT, volume solids, transfer efficiency, loss and coat count.');const theoretical=area*dft*coats/(1000*vs),spray=theoretical/eff,order=spray*(1+loss);return {theoretical_l:theoretical,after_transfer_l:spray,procurement_l:order,assumptions:'Uniform DFT, constant volume solids and transfer efficiency; excludes stripe coat, roughness correction, plural-component flush/pot loss and packaging rounding unless included in loss.'};}
const api={meshMetrics,parseOBJ,parseSTL,parseDXF,parseIFC,parseIFCUnitScale,parseSTEP,parseCSV,parseFile,summarize,coatingEstimate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.MASACADTakeoff=api;
})(typeof globalThis!=='undefined'?globalThis:this);
if(typeof document!=='undefined'){
 const byId=id=>document.getElementById(id),state={records:[],files:[],lang:'en',lastEstimate:null,rotX:-.45,rotY:.65,zoom:1,drag:null};
 const fmt=(n,d=3)=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:d}):'—';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const dict={
 'CAD / BIM Geometry Take-off':'برداشت هندسی CAD / BIM','Local-browser geometry import, surface-area reconciliation and coating quantity estimation.':'ورود هندسه در مرورگر، تطبیق مساحت سطوح و برآورد مقدار پوشش.',
 '1 · Import a geometry file':'۱ · ورود فایل هندسی','Files are processed locally in this browser session. They are not uploaded to a server or saved to an account.':'فایل‌ها فقط در همین نشست مرورگر پردازش می‌شوند و به سرور ارسال یا در حساب ذخیره نمی‌شوند.',
 'Select one or more files':'یک یا چند فایل انتخاب کنید','DXF · IFC4 tessellated · STEP tessellated subset · OBJ · STL · triangle CSV':'DXF · هندسه مش‌بندی‌شده IFC4 · زیرمجموعه مش‌بندی‌شده STEP · OBJ · STL · CSV مثلث‌ها',
 'Model coordinate unit (applied to DXF / OBJ / STL / STEP / CSV)':'واحد مختصات مدل (برای DXF / OBJ / STL / STEP / CSV)','Model coordinate unit (manual formats; IFC SI units auto-detected)':'واحد مختصات مدل (برای قالب‌های دستی؛ واحد SI در IFC خودکار شناسایی می‌شود)','Metres (m)':'متر (m)','Millimetres (mm)':'میلی‌متر (mm)','Inches (in)':'اینچ (in)','Feet (ft)':'فوت (ft)',
 'Default coating scope classification':'طبقه‌بندی پیش‌فرض دامنه پوشش','Unclassified — confirm scope':'طبقه‌بندی‌نشده — نیازمند تأیید','External surface':'سطح خارجی','Internal surface':'سطح داخلی','Both / total exposed':'هر دو / کل سطح در معرض','Exclude from coating':'خارج از دامنه پوشش',
 'No model imported.':'هنوز مدلی وارد نشده است.','2 · Geometry summary':'۲ · خلاصه هندسه','Imported area (m²)':'مساحت واردشده (مترمربع)','Mesh groups / models':'گروه‌های مش / مدل‌ها','Triangles / faces':'مثلث‌ها / وجوه','Closed-mesh volume (m³)':'حجم مش بسته (مترمکعب)','Import a file to populate this register.':'برای تکمیل این جدول یک فایل وارد کنید.',
 'Model / layer':'مدل / لایه','Source':'منبع','Area (m²)':'مساحت (مترمربع)','Mesh / entities':'مش / موجودیت‌ها','Topology / scope':'توپولوژی / دامنه','Coating classification':'طبقه‌بندی پوشش',
 '3 · Coating quantity estimate':'۳ · برآورد مقدار پوشش','Select only confirmed paintable surface groups. Imported surface area is not automatically assumed to be paintable area.':'فقط گروه‌های سطحیِ تأییدشده برای رنگ‌آمیزی را انتخاب کنید. مساحت واردشده خودکار به‌عنوان سطح قابل‌رنگ‌آمیزی فرض نمی‌شود.',
 'Target DFT per coat (µm)':'DFT هدف هر لایه (میکرون)','Volume solids (%)':'درصد حجمی جامد','Transfer efficiency (%)':'راندمان انتقال رنگ (%)','Additional allowance / loss (%)':'درصد پرت / افزوده','Number of coats':'تعداد لایه‌ها',
 'Calculate selected paint area & litres':'محاسبه سطح انتخابی و لیتر رنگ','Selected paint area (m²)':'سطح انتخابی رنگ (مترمربع)','Theoretical litres':'حجم تئوری رنگ (لیتر)','After transfer-efficiency adjustment (L)':'پس از اعمال راندمان انتقال (لیتر)','Procurement estimate (L)':'برآورد خرید (لیتر)','No estimate calculated.':'هنوز برآوردی محاسبه نشده است.',
 '4 · Export and engineering controls':'۴ · خروجی و کنترل‌های مهندسی','Export take-off CSV':'خروجی CSV برداشت مقادیر','Export geometry report JSON':'خروجی JSON گزارش هندسه','Clear session':'پاک‌سازی نشست',
 'Model fidelity and engineering limitations.':'وفاداری مدل و محدودیت‌های مهندسی.','QC Home ↗':'صفحه اصلی QC ↗','Parametric Surface Engine ↗':'موتور پارامتریک سطوح ↗',
 'Unclassified':'طبقه‌بندی‌نشده','Open mesh':'مش باز','Closed mesh':'مش بسته','Boundary edges':'لبه‌های مرزی','Non-manifold edges':'لبه‌های نامنظم',
 'Interactive 3D mesh preview':'پیش‌نمایش تعاملی مش سه‌بعدی','Drag to rotate · scroll to zoom · tessellated mesh preview only':'برای چرخش بکشید · برای بزرگ‌نمایی پیمایش کنید · فقط پیش‌نمایش مش‌بندی‌شده',
 'DXF: 3D solids are not expanded; LWPOLYLINE bulge arcs are evaluated analytically.':'DXF: احجام سه‌بعدی بازسازی نمی‌شوند؛ قوس‌های Bulge در LWPOLYLINE به‌صورت تحلیلی محاسبه می‌شوند.',
 'Triangle area = ½ ‖(B−A) × (C−A)‖ · scale²':'مساحت مثلث = ½ ‖(B−A) × (C−A)‖ · scale²',
 'Closed-mesh volume = |Σ A · (B × C)| / 6 · scale³':'حجم مش بسته = |Σ A · (B × C)| / 6 · scale³',
 'Theoretical coating litres = Area × DFT × coats / (1000 × volume-solids fraction)':'حجم نظری رنگ = مساحت × DFT × تعداد لایه / (1000 × کسر جامد حجمی)',
 'M.A.S.A. QC · Offline-first prototype. No model file leaves the browser. Results are estimates subject to model quality, units, project scope and approved inspection / procurement procedures.':'M.A.S.A. QC · نمونه اولیه با پردازش محلی. هیچ فایل مدلی از مرورگر خارج نمی‌شود. نتایج تخمینی و تابع کیفیت مدل، واحدها، دامنه پروژه و رویه‌های مصوب بازرسی و خرید هستند.',
 'Import a tessellated 3D model to preview it here.':'برای پیش‌نمایش، یک مدل سه‌بعدی مش‌بندی‌شده وارد کنید.',
 'No model imported.':'هنوز مدلی وارد نشده است.'
 };
 const reverse=Object.fromEntries(Object.entries(dict).map(([a,b])=>[b,a]));
 function applyLanguage(lang){state.lang=lang;document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.body.style.textAlign=lang==='fa'?'right':'left';const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){const raw=n.nodeValue.trim();if(!raw||n.parentElement.closest('script,style,.formula,input,textarea'))continue;const val=lang==='fa'?dict[raw]:reverse[raw];if(val)n.nodeValue=n.nodeValue.replace(raw,val);}byId('lang').textContent=lang==='fa'?'English':'فارسی';}
 function scopeOptions(value){return [['unclassified','Unclassified'],['external','External surface'],['internal','Internal surface'],['both','Both / total exposed'],['excluded','Exclude from coating']].map(([v,l])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+(state.lang==='fa'?(dict[l]||l):l)+'</option>').join('');}

 function renderPreview(){
  const canvas=byId('modelPreview');if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
  const w=canvas.clientWidth||900,h=canvas.clientHeight||340,dpr=window.devicePixelRatio||1;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#081421';ctx.fillRect(0,0,w,h);
  const items=[];for(const f of state.files)for(const m of (f.parsed.meshes||[]))items.push({mesh:m,scale:f.scale});
  if(!items.length){ctx.fillStyle='#9aabc0';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText(state.lang==='fa'?'برای پیش‌نمایش، یک مدل سه‌بعدی مش‌بندی‌شده وارد کنید.':'Import a tessellated 3D model to preview it here.',w/2,h/2);return;}
  const points=[];const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const item of items)for(const p of item.mesh.vertices){const q=p.map(x=>x*item.scale);points.push(q);for(let k=0;k<3;k++){min[k]=Math.min(min[k],q[k]);max[k]=Math.max(max[k],q[k]);}}const center=min.map((x,i)=>(x+max[i])/2),span=Math.max(...max.map((x,i)=>x-min[i]),1e-6);
  const cosY=Math.cos(state.rotY),sinY=Math.sin(state.rotY),cosX=Math.cos(state.rotX),sinX=Math.sin(state.rotX),scale=Math.min(w,h)*.72/span*state.zoom;
  const project=p=>{let x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];const x1=x*cosY-z*sinY,z1=x*sinY+z*cosY,y1=y*cosX-z1*sinX,z2=y*sinX+z1*cosX;return {x:w/2+x1*scale,y:h/2-y1*scale,z:z2};};
  const faces=[];for(const item of items){const m=item.mesh,step=Math.max(1,Math.ceil(m.faces.length/6000));for(let i=0;i<m.faces.length;i+=step){const f=m.faces[i];for(let q=1;q<f.length-1;q++){const a=m.vertices[f[0]],b=m.vertices[f[q]],c=m.vertices[f[q+1]];if(!a||!b||!c)continue;const pp=[a,b,c].map(p=>project(p.map(x=>x*item.scale)));faces.push({p:pp,z:(pp[0].z+pp[1].z+pp[2].z)/3});}}}
  faces.sort((a,b)=>a.z-b.z);ctx.lineWidth=.65;for(const f of faces){ctx.beginPath();ctx.moveTo(f.p[0].x,f.p[0].y);ctx.lineTo(f.p[1].x,f.p[1].y);ctx.lineTo(f.p[2].x,f.p[2].y);ctx.closePath();ctx.fillStyle='rgba(83,199,181,.10)';ctx.strokeStyle='rgba(125,215,207,.65)';ctx.fill();ctx.stroke();}
  ctx.fillStyle='#9aabc0';ctx.font='11px system-ui';ctx.textAlign='left';ctx.fillText(state.lang==='fa'?faces.length.toLocaleString()+' وجه نمایش‌داده‌شده · '+points.length.toLocaleString()+' رأس':faces.length.toLocaleString()+' rendered facets · '+points.length.toLocaleString()+' vertices',12,h-12);
 }
 function bindPreviewControls(){
  const canvas=byId('modelPreview');if(!canvas)return;
  canvas.addEventListener('pointerdown',e=>{state.drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!state.drag)return;state.rotY+=(e.clientX-state.drag.x)*.009;state.rotX+=(e.clientY-state.drag.y)*.009;state.drag={x:e.clientX,y:e.clientY};renderPreview();});
  canvas.addEventListener('pointerup',()=>{state.drag=null;});canvas.addEventListener('pointercancel',()=>{state.drag=null;});
  canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=Math.max(.15,Math.min(8,state.zoom*Math.exp(-e.deltaY*.001)));renderPreview();},{passive:false});
  window.addEventListener('resize',renderPreview);
 }

 function render(){
  const rows=byId('rows');if(!state.records.length){rows.innerHTML='<tr><td colspan="6" class="muted">Import a file to populate this register.</td></tr>';byId('estimate').disabled=byId('csv').disabled=byId('json').disabled=true;return;}
  rows.innerHTML=state.records.map((r,i)=>'<tr><td><label><input type="checkbox" data-include="'+i+'" '+(r.include?'checked':'')+' style="width:auto;margin-right:6px">'+esc(r.name)+'</label><div class="muted">'+esc(r.layer||'')+'</div></td><td>'+esc(r.source)+'</td><td>'+fmt(r.area_m2,4)+'</td><td>'+r.count+'</td><td>'+esc(r.topology||'2D / planar')+'</td><td><select data-scope="'+i+'" aria-label="Coating scope for '+esc(r.name)+'">'+scopeOptions(r.scope)+'</select></td></tr>').join('');
  const total=state.records.reduce((s,r)=>s+r.area_m2,0),tris=state.records.reduce((s,r)=>s+(r.triangles||0),0),closed=state.records.filter(r=>Number.isFinite(r.volume_m3)).reduce((s,r)=>s+r.volume_m3,0);
  byId('area').textContent=fmt(total,4);byId('models').textContent=state.records.length;byId('triangles').textContent=tris.toLocaleString();byId('volume').textContent=closed?fmt(closed,5):'—';
  byId('estimate').disabled=byId('csv').disabled=byId('json').disabled=false;renderPreview();
  rows.querySelectorAll('[data-include]').forEach(el=>el.addEventListener('change',()=>{state.records[+el.dataset.include].include=el.checked;}));
  rows.querySelectorAll('[data-scope]').forEach(el=>el.addEventListener('change',()=>{state.records[+el.dataset.scope].scope=el.value;}));
 }
 function addParsed(file,parsed,scale){
  if(parsed.dxf){for(const layer of parsed.dxf.layers){state.records.push({name:file.name+' · '+layer.layer,layer:layer.layer,source:'DXF layer',area_m2:layer.area_drawing_units2*scale*scale,count:layer.entity_count,triangles:0,topology:'2D / DXF entities',scope:byId('scopeDefault').value,include:true,details:layer});}}
  for(const mesh of parsed.meshes||[]){const m=MASACADTakeoff.meshMetrics(mesh.vertices,mesh.faces,scale);state.records.push({name:file.name+' · '+mesh.name,layer:mesh.layer||'',source:mesh.source,area_m2:m.area_m2,count:m.triangle_count,triangles:m.triangle_count,topology:(m.closed_mesh?'Closed mesh · '+m.orientation:'Open mesh · '+m.boundary_edges+' boundary edges')+(m.duplicate_triangles?' · '+m.duplicate_triangles+' duplicate facets':''),scope:byId('scopeDefault').value,include:true,details:m,volume_m3:m.absolute_volume_m3});}
  state.files.push({name:file.name,format:parsed.format,scale,unitInfo:parsed.unitInfo||null,parsed});
 }
 async function loadFiles(fileList){
  const files=[...fileList];if(!files.length)return;byId('status').textContent='Reading '+files.length+' file(s)…';const failures=[];
  for(const file of files){try{const ext=file.name.split('.').pop().toLowerCase();const data=ext==='stl'?await file.arrayBuffer():await file.text();const parsed=MASACADTakeoff.parseFile(file.name,data),scale=parsed.unitScaleToMetre??Number(byId('units').value);addParsed(file,parsed,scale);}catch(e){failures.push(file.name+': '+e.message);}}
  const warn=[];for(const f of state.files){if(f.format==='IFC')warn.push('IFC: only IfcTriangulatedFaceSet entities are evaluated.');if(f.format==='STEP')warn.push('STEP: only tessellated COORDINATES_LIST / TRIANGULATED_FACE_SET entities are evaluated.');if(f.format==='DXF')warn.push('DXF: 3D solids are not expanded; LWPOLYLINE bulge arcs are evaluated analytically.');}
  byId('warnings').textContent=[...new Set(warn)].join(' ');byId('status').textContent='Imported '+state.files.length+' file(s). Verify coordinate units, geometry revision and coating scope before using the take-off. IFC SI length units are auto-detected when present; other formats use the selected unit scale.'+(failures.length?'\\nImport errors:\\n'+failures.join('\\n'):'');render();
 }
 function estimate(){
  try{const selected=state.records.filter(r=>r.include&&['external','internal','both'].includes(r.scope)),area=selected.reduce((s,r)=>s+r.area_m2,0);if(!selected.length)throw new Error('Select at least one group and explicitly classify it as external, internal or both. Unclassified and excluded groups are not included.');const r=MASACADTakeoff.coatingEstimate(area,{dft_um:+byId('dft').value,volume_solids_pct:+byId('vs').value,transfer_efficiency_pct:+byId('eff').value,loss_pct:+byId('loss').value,coats:+byId('coats').value});state.lastEstimate={area_m2:area,...r,selected:selected.map(x=>x.name)};byId('selectedArea').textContent=fmt(area,4);byId('theoretical').textContent=fmt(r.theoretical_l,3);byId('spray').textContent=fmt(r.after_transfer_l,3);byId('order').textContent=fmt(r.procurement_l,3);byId('estimateNote').textContent=r.assumptions;byId('estimateNote').className='muted';}catch(e){byId('estimateNote').textContent=e.message;byId('estimateNote').className='error';}
 }
 function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
 function csvExport(){const head=['model','layer','source','area_m2','element_count','triangle_count','topology','coating_scope','included'];const lines=[head.join(',')];for(const r of state.records){const vals=[r.name,r.layer,r.source,r.area_m2,r.count,r.triangles,r.topology,r.scope,r.include];lines.push(vals.map(x=>{let v=String(x??'');if(typeof x==='string'&&/^[=+@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}).join(','));}download('qc-cad-bim-takeoff.csv','\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8');}
 function jsonExport(){download('qc-cad-bim-takeoff.json',JSON.stringify({created_at:new Date().toISOString(),files:state.files.map(f=>({name:f.name,format:f.format,unit_scale_to_m:f.scale,unit_info:f.unitInfo})),records:state.records,coating_estimate:state.lastEstimate},null,2),'application/json');}
 byId('files').addEventListener('change',e=>loadFiles(e.target.files));byId('estimate').addEventListener('click',estimate);byId('csv').addEventListener('click',csvExport);byId('json').addEventListener('click',jsonExport);byId('reset').addEventListener('click',()=>{state.records=[];state.files=[];state.lastEstimate=null;byId('files').value='';byId('status').textContent='No model imported.';byId('warnings').textContent='';['area','volume','selectedArea','theoretical','spray','order'].forEach(id=>byId(id).textContent='—');byId('models').textContent=byId('triangles').textContent='0';byId('estimateNote').textContent='No estimate calculated.';render();renderPreview();});
 byId('lang').addEventListener('click',()=>{applyLanguage(state.lang==='en'?'fa':'en');render();});
 bindPreviewControls();render();renderPreview();
}