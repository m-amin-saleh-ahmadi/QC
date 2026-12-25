'use strict';
(function(root){
  const required=(v,n)=>{const s=String(v??'').trim();if(!s)throw new Error(n+' is required.');return s;};
  const num=(v,n)=>{if(v===null||v===undefined||String(v).trim()==='')throw new Error(n+' is required.');const x=Number(v);if(!Number.isFinite(x))throw new Error(n+' must be numeric.');return x;};
  const MATERIAL_TYPES=['coating','hardener','thinner','abrasive','steel','rebar','cement','concrete-admixture','welding-consumable','pipe-fitting','cable','instrument','other'];
  const STATES=['quarantine','released','rejected','expired','consumed','returned'];
  function createLot(input){
    const type=required(input.materialType,'Material type').toLowerCase();
    if(!MATERIAL_TYPES.includes(type))throw new Error('Unsupported material type.');
    const qty=num(input.receivedQty,'Received quantity');if(qty<=0)throw new Error('Received quantity must be greater than zero.');
    const mfg=required(input.manufactureDate,'Manufacture date'),expiry=String(input.expiryDate||'').trim();
    if(expiry&&expiry<mfg)throw new Error('Expiry date cannot precede manufacture date.');
    const lot={id:required(input.id,'Material record ID'),materialType:type,description:required(input.description,'Material description'),manufacturer:required(input.manufacturer,'Manufacturer'),productCode:required(input.productCode,'Product code'),batchLot:required(input.batchLot,'Batch / lot number'),serialNumbers:String(input.serialNumbers||'').trim(),supplier:required(input.supplier,'Supplier'),purchaseOrder:required(input.purchaseOrder,'Purchase order'),deliveryNote:required(input.deliveryNote,'Delivery note'),manufactureDate:mfg,expiryDate:expiry,receivedDate:required(input.receivedDate,'Received date'),receivedQty:qty,unit:required(input.unit,'Unit'),storageLocation:required(input.storageLocation,'Storage location'),projectSpec:required(input.projectSpec,'Project specification and revision'),tdsRevision:String(input.tdsRevision||'').trim(),sdsRevision:String(input.sdsRevision||'').trim(),cofcNumber:String(input.cofcNumber||'').trim(),coaNumber:String(input.coaNumber||'').trim(),mtcNumber:String(input.mtcNumber||'').trim(),certificateRefs:String(input.certificateRefs||'').trim(),visualInspection:String(input.visualInspection||'pending'),documentReview:String(input.documentReview||'pending'),technicalReview:String(input.technicalReview||'pending'),labelVerified:String(input.labelVerified||'no'),packagingVerified:String(input.packagingVerified||'no'),status:'quarantine',releasedQty:0,issuedQty:0,consumedQty:0,returnedQty:0,transactions:[],createdAt:new Date().toISOString()};
    if(lot.visualInspection==='reject'||lot.documentReview==='reject'||lot.technicalReview==='reject')lot.status='rejected';
    return lot;
  }
  function assessLot(lot,approval){
    if(!lot||!lot.id)throw new Error('Material lot not found.');
    if(lot.status!=='quarantine'&&lot.status!=='under inspection')throw new Error('Only quarantined or under-inspection lots can be released.');
    if(lot.expiryDate&&lot.expiryDate<required(approval.assessmentDate,'Assessment date'))throw new Error('Material is expired; release blocked.');
    const checks={documentReview:lot.documentReview==='pass',technicalReview:lot.technicalReview==='pass',visualInspection:lot.visualInspection==='pass',labelVerified:lot.labelVerified==='yes',packagingVerified:lot.packagingVerified==='yes',certificateReference:!!(lot.cofcNumber||lot.coaNumber||lot.mtcNumber||lot.certificateRefs)};
    const failed=Object.keys(checks).filter(k=>!checks[k]);
    if(failed.length)throw new Error('Release blocked. Complete checks: '+failed.join(', '));
    if(approval.authorized!==true)throw new Error('Authorized QA/QC release approval is required.');
    required(approval.approvedBy,'Approver');required(approval.reportNo,'Incoming inspection report');
    lot.status='released';lot.releasedQty=lot.receivedQty-lot.returnedQty;
    lot.release={approvedBy:approval.approvedBy,reportNo:approval.reportNo,date:approval.assessmentDate,checks};
    return lot;
  }
  function balance(lot){return Number((lot.releasedQty-lot.issuedQty-lot.returnedQty).toFixed(6));}
  function issueLot(lot,input){
    if(lot.status!=='released')throw new Error('Only released lots can be issued.');
    if(lot.expiryDate&&lot.expiryDate<required(input.date,'Issue date'))throw new Error('Expired lot; issue blocked.');
    const qty=num(input.quantity,'Issue quantity');if(qty<=0||qty>balance(lot)+1e-9)throw new Error('Issue quantity exceeds available released balance.');
    const tx={id:required(input.id,'Issue transaction ID'),type:'issue',date:input.date,quantity:qty,unit:lot.unit,workPackage:required(input.workPackage,'Work package'),areaTag:required(input.areaTag,'Area / asset tag'),issuedTo:required(input.issuedTo,'Issued to'),reference:required(input.reference,'Issue voucher / permit')};
    lot.issuedQty=Number((lot.issuedQty+qty).toFixed(6));lot.transactions.push(tx);return tx;
  }
  function consumeLot(lot,input){
    if(lot.expiryDate&&lot.expiryDate<required(input.date,'Consumption date'))throw new Error('Expired lot; consumption blocked.');
    const qty=num(input.quantity,'Consumption quantity');
    const issued=lot.transactions.filter(t=>t.type==='issue').reduce((s,t)=>s+t.quantity,0);
    const consumed=lot.transactions.filter(t=>t.type==='consume').reduce((s,t)=>s+t.quantity,0);
    if(qty<=0||qty>issued-consumed+1e-9)throw new Error('Consumption exceeds issued unconsumed balance.');
    const tx={id:required(input.id,'Consumption transaction ID'),type:'consume',date:required(input.date,'Consumption date'),quantity:qty,unit:lot.unit,workPackage:required(input.workPackage,'Work package'),areaTag:required(input.areaTag,'Area / asset tag / coating zone'),activity:required(input.activity,'Activity / coat / layer / operation'),operator:required(input.operator,'Crew / applicator / operator'),inspectionRef:required(input.inspectionRef,'Related inspection / daily report')};
    lot.consumedQty=Number((lot.consumedQty+qty).toFixed(6));lot.transactions.push(tx);return tx;
  }
  function returnLot(lot,input){
    if(lot.status!=='released')throw new Error('Only released material can be returned to stock.');
    const qty=num(input.quantity,'Return quantity');if(qty<=0||qty>balance(lot)+1e-9)throw new Error('Return quantity exceeds available balance.');
    const tx={id:required(input.id,'Return transaction ID'),type:'return',date:required(input.date,'Return date'),quantity:qty,unit:lot.unit,reason:required(input.reason,'Return reason'),storageLocation:required(input.storageLocation,'Return storage location'),condition:required(input.condition,'Condition after return'),authorizedBy:required(input.authorizedBy,'Return authorization')};
    lot.returnedQty=Number((lot.returnedQty+qty).toFixed(6));lot.transactions.push(tx);return tx;
  }
  function reconcile(lot){
    const issued=lot.transactions.filter(t=>t.type==='issue').reduce((s,t)=>s+t.quantity,0);
    const consumed=lot.transactions.filter(t=>t.type==='consume').reduce((s,t)=>s+t.quantity,0);
    const returned=lot.transactions.filter(t=>t.type==='return').reduce((s,t)=>s+t.quantity,0);
    const unconsumed=issued-consumed;
    return {received:lot.receivedQty,released:lot.releasedQty,issued,consumed,returned,available:balance(lot),issuedUnconsumed:Number(unconsumed.toFixed(6)),massBalanceVariance:Number((lot.releasedQty-issued-returned-balance(lot)).toFixed(6)),unit:lot.unit,balanced:Math.abs(lot.issuedQty-issued)<1e-8&&Math.abs(lot.consumedQty-consumed)<1e-8&&Math.abs(lot.returnedQty-returned)<1e-8};
  }
  function traceBack(lots,areaTag){
    const key=required(areaTag,'Area / asset tag');
    return lots.flatMap(l=>l.transactions.filter(t=>(t.type==='consume'||t.type==='issue')&&t.areaTag.toLowerCase()===key.toLowerCase()).map(t=>({materialRecordId:l.id,materialType:l.materialType,description:l.description,manufacturer:l.manufacturer,productCode:l.productCode,batchLot:l.batchLot,expiryDate:l.expiryDate,transaction:t,projectSpec:l.projectSpec,release:l.release||null})));
  }
  function validateKit(components){
    if(!Array.isArray(components)||components.length<2)throw new Error('A multi-component kit must reference at least two component lots.');
    const roles=new Set();return components.map(c=>{const role=required(c.role,'Kit component role').toLowerCase();if(roles.has(role))throw new Error('Duplicate kit component role: '+role);roles.add(role);const quantity=num(c.quantity,'Component quantity');if(quantity<=0)throw new Error('Component quantity must be greater than zero.');return {role,materialRecordId:required(c.materialRecordId,'Component material record ID'),batchLot:required(c.batchLot,'Component batch / lot'),quantity,unit:required(c.unit,'Component unit')};});
  }
  function csv(rows){const safe=v=>{let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return rows.map(r=>r.map(safe).join(',')).join('\r\n');}
  root.MASAMaterialTraceability={MATERIAL_TYPES,STATES,createLot,assessLot,balance,issueLot,consumeLot,returnLot,reconcile,traceBack,validateKit,csv};
})(typeof globalThis!=='undefined'?globalThis:window);
