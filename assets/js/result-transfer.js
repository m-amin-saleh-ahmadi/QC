/* M.A.S.A. QC Engineering Data Transfer — versioned, unit-aware, auditable browser-local exchange. */
(function(root){
"use strict";
const SCHEMA="masa-qc-result/v2";
const UNITS={
 "m":{"d":"length","f":1},"mm":{"d":"length","f":1e-3},"cm":{"d":"length","f":1e-2},"km":{"d":"length","f":1e3},
 "in":{"d":"length","f":.0254},"ft":{"d":"length","f":.3048},
 "m²":{"d":"area","f":1},"m2":{"d":"area","f":1},"mm²":{"d":"area","f":1e-6},"mm2":{"d":"area","f":1e-6},
 "cm²":{"d":"area","f":1e-4},"cm2":{"d":"area","f":1e-4},"ft²":{"d":"area","f":.09290304},"ft2":{"d":"area","f":.09290304},
 "m³":{"d":"volume","f":1},"m3":{"d":"volume","f":1},"L":{"d":"volume","f":1e-3},"l":{"d":"volume","f":1e-3},
 "mL":{"d":"volume","f":1e-6},"mm³":{"d":"volume","f":1e-9},"mm3":{"d":"volume","f":1e-9},
 "kg":{"d":"mass","f":1},"g":{"d":"mass","f":1e-3},"t":{"d":"mass","f":1e3},
 "Pa":{"d":"pressure","f":1},"kPa":{"d":"pressure","f":1e3},"MPa":{"d":"pressure","f":1e6},"bar":{"d":"pressure","f":1e5},
 "µm":{"d":"length","f":1e-6},"um":{"d":"length","f":1e-6},"micron":{"d":"length","f":1e-6},
 "°C":{"d":"temperature","f":1,"o":273.15},"K":{"d":"temperature","f":1},"°F":{"d":"temperature","f":5/9,"o":255.3722222222},
 "s":{"d":"time","f":1},"min":{"d":"time","f":60},"h":{"d":"time","f":3600},"day":{"d":"time","f":86400},
 "m²/L":{"d":"coverage","f":1},"m2/L":{"d":"coverage","f":1},
 "%":{"d":"ratio","f":.01},"fraction":{"d":"ratio","f":1},
 "dimensionless":{"d":"dimensionless","f":1},"count":{"d":"count","f":1},
 "DPMO":{"d":"rate","f":1},"ppm":{"d":"rate","f":1e-6},
 "kg/m³":{"d":"density","f":1},"g/cm³":{"d":"density","f":1000},
 "m/s":{"d":"velocity","f":1},"mm/s":{"d":"velocity","f":1e-3},
 "N":{"d":"force","f":1},"kN":{"d":"force","f":1e3},"N·m":{"d":"moment","f":1},"kN·m":{"d":"moment","f":1e3},
 "kWh":{"d":"energy","f":3.6e6},"J":{"d":"energy","f":1}
};
function numeric(value){
 if(typeof value==="number")return Number.isFinite(value)?value:NaN;
 const s=String(value??"").trim().replace(/,/g,"");
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s))return NaN;
 const n=Number(s);return Number.isFinite(n)?n:NaN;
}
function canonicalUnit(u){
 const s=String(u||"").trim();
 if(UNITS[s])return s;
 const candidates=Object.keys(UNITS).sort((a,b)=>b.length-a.length);
 for(const unit of candidates)if(s.startsWith(unit+" ")||s.startsWith(unit+" (")||s===unit)return unit;
 return s;
}
function unitInfo(u){return UNITS[canonicalUnit(u)]||null;}
function convert(value,from,to){
 const n=numeric(value);if(!Number.isFinite(n))throw new Error("Source value is not a finite number.");
 if(!from||!to||from===to)return {value:n,converted:false,compatible:from===to};
 const a=unitInfo(from),b=unitInfo(to);
 if(!a||!b)throw new Error("Unit conversion is not defined for "+from+" → "+to+".");
 if(a.d!==b.d)throw new Error("Dimension mismatch: "+from+" ("+a.d+") cannot be entered into "+to+" ("+b.d+").");
 const base=n*a.f+(a.o||0),converted=(base-(b.o||0))/b.f;
 return {value:converted,converted:true,compatible:true};
}
function makePayload(source,title,inputs,result,primaryOnly,meta){
 const r=result&&typeof result==="object"?result:{},v=numeric(r.value);
 if(!Number.isFinite(v))throw new Error("Cannot package a result without a finite numeric primary value.");
 const unit=String(r.unit||"").trim();
 const payload={schema:SCHEMA,createdAt:new Date().toISOString(),source:String(source||"QC calculator"),title:String(title||""),primary:{value:v,unit,quantity:(meta&&meta.quantity)||"",dimension:(unitInfo(unit)||{}).d||"unknown"},inputs:primaryOnly?{}:(inputs||{}),result:primaryOnly?{value:v,unit}:r,meta:meta||{},integrity:{numericFinite:true,unitDeclared:!!unit}};
 return payload;
}
function parsePlainNumber(text){
 const raw=String(text).trim(),match=raw.match(/\s+([A-Za-zµ°²³/%·]+)$/u);
 const n=numeric(raw.replace(/\s+[A-Za-zµ°²³/%·]+$/u,""));
 if(!Number.isFinite(n))throw new Error("Clipboard is neither a valid QC data package nor a plain number.");
 return {schema:"plain-number",source:"External clipboard",primary:{value:n,unit:match?match[1]:""},inputs:{},result:{value:n}};
}
function parsePayload(text){
 let obj;try{obj=JSON.parse(String(text));}catch(_){return parsePlainNumber(text);}
 if(obj&&/^masa-qc-result\/v[12]$/.test(obj.schema)&&obj.primary&&Number.isFinite(numeric(obj.primary.value))){
  if(obj.schema==="masa-qc-result/v1")obj.schema=SCHEMA;
  return obj;
 }
 return parsePlainNumber(text);
}
async function write(text){if(!root.navigator?.clipboard?.writeText)throw new Error("Clipboard write is unavailable. Use HTTPS or localhost and grant clipboard permission.");await root.navigator.clipboard.writeText(text);}
async function read(){if(!root.navigator?.clipboard?.readText)throw new Error("Clipboard read is unavailable. Use HTTPS or localhost and grant clipboard permission.");return root.navigator.clipboard.readText();}
function button(label,fn){const b=document.createElement("button");b.type="button";b.className="secondary";b.textContent=label;b.addEventListener("click",fn);b.style.cssText="padding:6px 9px;font-size:.76rem;white-space:nowrap";return b;}
function notify(host,msg,error){if(!host)return;let n=host.querySelector(":scope > .masa-transfer-status");if(!n){n=document.createElement("span");n.className="masa-transfer-status meta";n.setAttribute("role","status");host.append(n);}n.textContent=msg;n.style.color=error?"#ffaaa3":"";}
function inferTargetUnit(input){
 if(input.dataset.unit||input.dataset.targetUnit)return canonicalUnit(input.dataset.unit||input.dataset.targetUnit);
 const label=input.closest("label"),txt=((input.getAttribute("aria-label")||"")+" "+(label?label.textContent:"")).toLowerCase();
 const matches=Object.keys(UNITS).sort((x,y)=>y.length-x.length);
 for(const u of matches){
  const token=u.toLowerCase();
  if(txt.includes("("+token+")")||txt.includes("["+token+"]")||txt.endsWith(" "+token)||txt.includes(" "+token+" "))return u;
 }
 return "";
}
function resultFields(p){
 const out=[{key:"primary",label:"Primary result",value:p.primary.value,unit:p.primary.unit}];
 const r=p.result||{};
 for(const [k,v] of Object.entries(r)){if(k==="value"||k==="unit"||k==="extra"||k==="notes"||k==="formula")continue;if(Number.isFinite(numeric(v)))out.push({key:k,label:k,value:numeric(v),unit:""});}
 for(const [k,v] of Object.entries(r.extra||{}))if(Number.isFinite(numeric(v))){
  const unit=/(?:^|_)(m2|m3|mm2|mm3|mm|cm|um|micron|kg|L|kpa|mpa|c)$/i.exec(k)?.[1]||"";
  const normalized=({m2:"m²",m3:"m³",mm2:"mm²",mm3:"mm³",mm:"mm",cm:"cm",um:"µm",micron:"µm",kpa:"kPa",mpa:"MPa",c:"°C"})[unit.toLowerCase()]||unit;
  out.push({key:"extra."+k,label:"Extra · "+k,value:numeric(v),unit:normalized});
 }
 for(const [k,v] of Object.entries(p.inputs||{}))if(Number.isFinite(numeric(v))){
  const suffix=/(?:^|_)(m2|m3|mm2|mm3|mm|cm|um|micron|kg|L|kpa|mpa|c)$/i.exec(k)?.[1]||"";
  const unit=({m2:"m²",m3:"m³",mm2:"mm²",mm3:"mm³",mm:"mm",cm:"cm",um:"µm",micron:"µm",kpa:"kPa",mpa:"MPa",c:"°C"})[suffix.toLowerCase()]||suffix;
  out.push({key:"input."+k,label:"Source input · "+k,value:numeric(v),unit});
 }
 return out;
}
async function pasteInto(input){
 const host=input.closest("label,.field,.form-group")||input.parentElement;
 try{
  const p=parsePayload(await read()),fields=resultFields(p);
  let chosen=fields[0];
  if(fields.length>1){
   const menu=fields.map((f,i)=>i+". "+f.label+" = "+f.value+(f.unit?" "+f.unit:"")).join("\n");
   const answer=root.prompt("Select a value to insert:\n"+menu,"0");
   if(answer===null)return;
   const i=Number(answer);if(!Number.isInteger(i)||i<0||i>=fields.length)throw new Error("Invalid output selection.");
   chosen=fields[i];
  }
  const targetUnit=inferTargetUnit(input);
  let value=chosen.value,warning="";
  if(chosen.unit&&targetUnit){
   const c=convert(value,chosen.unit,targetUnit);value=c.value;
   if(c.converted)warning=" Converted "+chosen.unit+" → "+targetUnit+".";
  }else if(chosen.unit!==targetUnit){
   warning=" Units are not fully declared; verify dimensional compatibility before calculating.";
   if(!root.confirm("Source unit: "+(chosen.unit||"unspecified")+"\nTarget unit: "+(targetUnit||"unspecified")+"\nInsert value without conversion?"))return;
  }
  if(!Number.isFinite(value))throw new Error("Selected output is not numeric.");
  input.value=String(Number(value.toPrecision(12)));
  input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));
  notify(host,"Inserted "+chosen.label+": "+value+(targetUnit?" "+targetUnit:"")+". "+warning,false);
 }catch(e){notify(host,e.message,true);}
}
function decorateInput(input){
 if(input.dataset.masaPasteReady||input.type!=="number"||input.closest(".masa-transfer-actions"))return;
 input.dataset.masaPasteReady="1";
 const wrap=document.createElement("span");wrap.className="masa-paste-wrap";wrap.style.cssText="display:flex;gap:6px;align-items:center;margin-top:5px";
 input.parentNode.insertBefore(wrap,input);wrap.append(input);
 wrap.append(button("Paste result",()=>pasteInto(input)));
}
function parseNumericDisplay(text){const m=String(text).trim().match(/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*?)\s*$/);if(!m)throw new Error('Result display is not a single numeric value with unit.');return {value:Number(m[1]),unit:m[2].trim()};}
function payloadFor(el,primaryOnly){
 const raw=el.dataset.transferPayload;
 if(raw){const p=parsePayload(raw);if(primaryOnly){p.inputs={};p.result={value:p.primary.value,unit:p.primary.unit};}return p;}
 const valueNode=el.querySelector(".value,[data-result-value]");
 if(valueNode){
  const parsed=parseNumericDisplay(valueNode.textContent);
  return makePayload(el.id||"QC module",document.title,{}, parsed,primaryOnly);
 }
 if(el.matches(".kpis")){
  const cards=[...el.querySelectorAll(".kpi")],entries=cards.map((k,i)=>({key:"kpi_"+i,label:k.querySelector("span")?.textContent.trim()||("KPI "+(i+1)),value:numeric(k.querySelector("strong")?.textContent)})).filter(x=>Number.isFinite(x.value));
  if(!entries.length)throw new Error("No numeric KPI values are available.");
  const extra=Object.fromEntries(entries.slice(1).map(x=>[x.key,x.value]));
  return makePayload(el.id||"QC summary",document.title,{}, {value:entries[0].value,unit:"",extra},primaryOnly,{labels:entries.map(x=>x.label)});
 }
 throw new Error("No numeric primary result is available.");
}
function decorateOutput(el){
 if(el.dataset.masaCopyReady)return;
 if(!((el.matches(".result,[data-transfer-output]")&&el.querySelector(".value,[data-result-value]"))||(el.matches(".kpis")&&el.querySelector(".kpi strong"))))return;
 el.dataset.masaCopyReady="1";
 const bar=document.createElement("div");bar.className="masa-transfer-actions";bar.style.cssText="display:flex;gap:7px;flex-wrap:wrap;margin-top:9px";
 bar.append(button("Copy result",async()=>{try{await write(JSON.stringify(payloadFor(el,true)));notify(el,"Primary result copied with its declared unit.");}catch(e){notify(el,e.message,true);}}));
 bar.append(button("Copy full output",async()=>{try{await write(JSON.stringify(payloadFor(el,false)));notify(el,"Full result package copied. Select the required output when pasting.");}catch(e){notify(el,e.message,true);}}));
 el.append(bar);
}
function scan(node){node.querySelectorAll?.('input[type="number"]').forEach(decorateInput);node.querySelectorAll?.(".result,.kpis,[data-transfer-output]").forEach(decorateOutput);}
function init(){
 if(!document.body||!root.MutationObserver)return;
 scan(document);
 new MutationObserver(ms=>ms.forEach(m=>{
  const target=m.target?.nodeType===1?m.target:m.target?.parentElement,host=target?.closest?.(".result,.kpis,[data-transfer-output]");
  if(host)decorateOutput(host);
  m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.('input[type="number"]'))decorateInput(n);else if(n.matches?.(".result,.kpis,[data-transfer-output]"))decorateOutput(n);scan(n);}});
 })).observe(document.body,{childList:true,subtree:true});
}
const api={SCHEMA,UNITS,numeric,canonicalUnit,unitInfo,convert,makePayload,parsePayload,resultFields,parseNumericDisplay,init};
root.MASAQCResultTransfer=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();}
})(typeof globalThis!=="undefined"?globalThis:this);
