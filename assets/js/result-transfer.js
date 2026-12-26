/* M.A.S.A. QC Result Transfer — browser-local, unit-aware hand-off between calculators. */
(function(root){
"use strict";
const SCHEMA="masa-qc-result/v1";
const num=v=>{const m=String(v??"").replace(/,/g,"").match(/[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?/);return m?Number(m[0]):NaN;};
function makePayload(source,title,inputs,result,primaryOnly){
 const r=result&&typeof result==="object"?result:{};
 return {schema:SCHEMA,createdAt:new Date().toISOString(),source:source||"QC calculator",title:title||"",primary:{value:Number(r.value),unit:String(r.unit||"")},inputs:primaryOnly?{}:(inputs||{}),result:primaryOnly?{value:r.value,unit:r.unit}:r};
}
function parsePayload(text){
 let obj;try{obj=JSON.parse(String(text));}catch(_){const n=num(text);if(!Number.isFinite(n))throw new Error("Clipboard does not contain a numeric value or M.A.S.A. QC result.");return {schema:"plain-number",primary:{value:n,unit:""},inputs:{},result:{value:n}};}
 if(obj&&obj.schema===SCHEMA&&obj.primary&&Number.isFinite(Number(obj.primary.value)))return obj;
 const n=num(text);if(Number.isFinite(n))return {schema:"plain-number",primary:{value:n,unit:""},inputs:{},result:{value:n}};
 throw new Error("Unsupported clipboard format.");
}
async function write(text){if(!navigator.clipboard?.writeText)throw new Error("Clipboard write is unavailable. Use a secure browser context.");await navigator.clipboard.writeText(text);}
async function read(){if(!navigator.clipboard?.readText)throw new Error("Clipboard read is unavailable. Use a secure browser context.");return navigator.clipboard.readText();}
function button(label,cls,fn){const b=document.createElement("button");b.type="button";b.className=cls||"secondary";b.textContent=label;b.addEventListener("click",fn);return b;}
function notify(host,msg){let n=host.querySelector(":scope > .masa-transfer-status");if(!n){n=document.createElement("span");n.className="masa-transfer-status meta";n.setAttribute("role","status");host.append(n);}n.textContent=msg;}
async function pasteInto(input){
 try{
  const p=parsePayload(await read()),key=input.name||input.id||"",r=p.result||{};
  let value;
  if(Object.prototype.hasOwnProperty.call(p.inputs||{},key)) value=p.inputs[key];
  else if(Object.prototype.hasOwnProperty.call(r,key)) value=r[key];
  else if(Object.prototype.hasOwnProperty.call(r.extra||{},key)) value=r.extra[key];
  else value=p.primary.value;
  const n=Number(value);if(!Number.isFinite(n))throw new Error("No numeric value is available for this field.");
  input.value=String(n);input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));
  const unit=p.primary.unit?(" · source unit: "+p.primary.unit):"";
  notify(input.closest("label,.field,.form-group")||input.parentElement,"Pasted "+n+unit+" — verify dimensional compatibility.");
 }catch(e){notify(input.parentElement,e.message);}
}
function decorateInput(input){
 if(input.dataset.masaPasteReady||input.type!=="number")return;
 input.dataset.masaPasteReady="1";
 const wrap=document.createElement("span");wrap.className="masa-paste-wrap";wrap.style.cssText="display:flex;gap:6px;align-items:center;margin-top:5px";
 input.parentNode.insertBefore(wrap,input);wrap.append(input);
 const b=button("Paste result","secondary",()=>pasteInto(input));b.style.cssText="padding:5px 8px;font-size:.75rem;white-space:nowrap";
 wrap.append(b);
}
function payloadFor(el,all){
 let raw=el.dataset.transferPayload;
 if(raw){try{const p=JSON.parse(raw);if(p&&p.schema===SCHEMA){if(!all){p.inputs={};p.result={value:p.primary.value,unit:p.primary.unit};}return p;}}catch(_){}}
 const vals=[...el.querySelectorAll(".value,.kpi strong,[data-result-value]")].map(x=>x.textContent.trim());
 const primaryText=vals[0]||el.textContent.trim();
 const n=num(primaryText);
 if(!Number.isFinite(n))throw new Error("No numeric result found in this output panel.");
 const labels=[...el.querySelectorAll(".kpi")].map(x=>x.textContent.trim());
 return makePayload(el.id||"QC module",document.title,{}, {value:n,unit:"see displayed result",extra:{displayed:labels}},!all);
}
function decorateOutput(el){
 if(el.dataset.masaCopyReady)return;
 const hasResult=el.matches(".result,[data-transfer-output]")&&el.querySelector(".value,[data-result-value]");
 const hasKpis=el.matches(".kpis")&&[...el.querySelectorAll("strong")].some(x=>Number.isFinite(num(x.textContent)));
 if(!hasResult&&!hasKpis)return;
 el.dataset.masaCopyReady="1";
 const bar=document.createElement("div");bar.className="masa-transfer-actions";bar.style.cssText="display:flex;gap:7px;flex-wrap:wrap;margin-top:9px";
 const one=button("Copy result","secondary",async()=>{try{const p=payloadFor(el,false);await write(JSON.stringify(p));notify(el,"Primary result copied. Paste it into another calculator input.");}catch(e){notify(el,e.message);}});
 const all=button("Copy full output","secondary",async()=>{try{const p=payloadFor(el,true);await write(JSON.stringify(p));notify(el,"Full result package copied, including available inputs and sub-results.");}catch(e){notify(el,e.message);}});
 one.style.cssText=all.style.cssText="padding:7px 10px;font-size:.78rem";
 bar.append(one,all);el.append(bar);
}
function scan(rootNode){
 (rootNode||document).querySelectorAll?.('input[type="number"]').forEach(decorateInput);
 (rootNode||document).querySelectorAll?.(".result,.kpis,[data-transfer-output]").forEach(decorateOutput);
}
function init(){
 scan(document);
 new MutationObserver(ms=>ms.forEach(m=>{
  const target=m.target?.nodeType===1?m.target:m.target?.parentElement;
  const host=target?.closest?.(".result,.kpis,[data-transfer-output]");
  if(host)decorateOutput(host);
  m.addedNodes.forEach(n=>{
   if(n.nodeType===1){
    if(n.matches?.('input[type="number"],.result,.kpis,[data-transfer-output]')){
     if(n.matches('input[type="number"]'))decorateInput(n);else decorateOutput(n);
    }
    scan(n);
   }
  });
 })).observe(document.body,{childList:true,subtree:true});
}
const api={SCHEMA,makePayload,parsePayload,init};root.MASAQCResultTransfer=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();}
})(typeof globalThis!=="undefined"?globalThis:this);
