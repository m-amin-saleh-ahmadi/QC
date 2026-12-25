'use strict';
(function(root){
  const D2=1.128,D3=0,D4=3.267;
  const finite=(v,n)=>{if(v===null||v===undefined||String(v).trim()==='')throw new Error(n+' is required.');const x=Number(v);if(!Number.isFinite(x))throw new Error(n+' must be a finite number.');return x;};
  const text=(v,n)=>{const s=String(v??'').trim();if(!s)throw new Error(n+' is required.');return s;};
  function inspect(input){
    const value=finite(input.value,'Measured value');
    const hasL=input.lower!==''&&input.lower!==null&&input.lower!==undefined;
    const hasU=input.upper!==''&&input.upper!==null&&input.upper!==undefined;
    const lo=hasL?finite(input.lower,'Lower limit'):null, hi=hasU?finite(input.upper,'Upper limit'):null;
    if(lo!==null&&hi!==null&&lo>hi)throw new Error('Lower limit cannot exceed upper limit.');
    if(lo===null&&hi===null)throw new Error('At least one project-approved limit is required.');
    const pass=(lo===null||value>=lo)&&(hi===null||value<=hi);
    const point=String(input.pointType||'surveillance').toLowerCase();
    if(!['hold','witness','review','surveillance'].includes(point))throw new Error('Invalid ITP point type.');
    const released=point!=='hold'||input.holdReleased===true;
    return {value,lower:lo,upper:hi,pointType:point,technicalResult:pass?'pass':'fail',releaseEligible:pass&&released,disposition:!pass?'nonconforming':released?'eligible-for-review':'hold-point-not-released',note:'Compare only with the approved project acceptance criterion and stated units; this tool does not supply code limits.'};
  }
  function closeNCR(input){
    const required=['id','description','containment','rootCause','correctiveAction','effectivenessEvidence','verifiedBy'];
    for(const k of required)text(input[k],k);
    if(input.effectivenessPassed!==true)throw new Error('Effectiveness verification must pass before closure.');
    if(input.approvedToClose!==true)throw new Error('Authorized closure approval is required.');
    return {id:String(input.id).trim(),status:'closed',closed:true,closureChecks:{description:true,containment:true,rootCause:true,correctiveAction:true,effectivenessEvidence:true,effectivenessPassed:true,verifiedBy:true,approvedToClose:true}};
  }
  function detectionSampleSize(input){
    const p=finite(input.defectRatePercent,'Defect rate'), c=finite(input.confidencePercent,'Confidence');
    if(!(p>0&&p<100))throw new Error('Defect rate must be greater than 0 and less than 100 percent.');
    if(!(c>0&&c<100))throw new Error('Confidence must be greater than 0 and less than 100 percent.');
    const q=p/100, confidence=c/100;
    const n=Math.ceil(Math.log(1-confidence)/Math.log(1-q));
    return {sampleSize:n,defectRatePercent:p,confidencePercent:c,assumption:'Independent Bernoulli opportunities; constant defect probability; perfect detection; sampling with replacement approximation. This is a detection-planning estimate, not an ISO 2859 / ANSI Z1.4 acceptance-sampling plan.'};
  }
  function imr(input){
    const raw=Array.isArray(input.values)?input.values:String(input.values||'').split(/[,\s;]+/);
    const x=raw.map(v=>String(v).trim()).filter(v=>v!=='').map(v=>finite(v,'Observation'));
    if(x.length<2)throw new Error('At least two sequential observations are required.');
    const mean=x.reduce((a,b)=>a+b,0)/x.length;
    const mr=x.slice(1).map((v,i)=>Math.abs(v-x[i]));
    const mrbar=mr.reduce((a,b)=>a+b,0)/mr.length;
    const sigma=mrbar/D2;
    const ucl=mean+3*sigma,lcl=mean-3*sigma;
    const mrUcl=D4*mrbar,mrLcl=D3*mrbar;
    const points=x.map((v,i)=>({index:i+1,value:v,outsideLimits:v>ucl||v<lcl}));
    const movingRanges=mr.map((v,i)=>({index:i+2,value:v,outsideLimits:v>mrUcl||v<mrLcl}));
    let cp=null,cpk=null;
    const hasL=input.lsl!==''&&input.lsl!==null&&input.lsl!==undefined;
    const hasU=input.usl!==''&&input.usl!==null&&input.usl!==undefined;
    if(hasL||hasU){
      const lsl=hasL?finite(input.lsl,'LSL'):null,usl=hasU?finite(input.usl,'USL'):null;
      if(lsl!==null&&usl!==null&&lsl>=usl)throw new Error('LSL must be lower than USL.');
      if(sigma>0&&lsl!==null&&usl!==null){cp=(usl-lsl)/(6*sigma);cpk=Math.min((usl-mean)/(3*sigma),(mean-lsl)/(3*sigma));}
      else if(sigma>0){cpk=lsl!==null?(mean-lsl)/(3*sigma):(usl-mean)/(3*sigma);}
    }
    return {count:x.length,mean,movingRangeAverage:mrbar,withinProcessSigmaEstimate:sigma,xChart:{center:mean,ucl,lcl,points},mrChart:{center:mrbar,ucl:mrUcl,lcl:mrLcl,points:movingRanges},potentialCp:cp,preliminaryCpk:cpk,signals:{xOutsideLimits:points.filter(p=>p.outsideLimits).map(p=>p.index),mrOutsideLimits:movingRanges.filter(p=>p.outsideLimits).map(p=>p.index)},note:'I-MR limits use a moving-range estimate (d2=1.128, D3=0, D4=3.267). Investigate special causes and time order. Capability indices are preliminary and require a stable, representative process and an appropriate distribution model; they are not proof of product conformity.'};
  }
  function validateITP(rows){
    if(!Array.isArray(rows)||!rows.length)throw new Error('At least one ITP activity is required.');
    const ids=new Set();
    return rows.map((r,i)=>{
      const id=text(r.id,'Activity ID');
      if(ids.has(id))throw new Error('Duplicate ITP activity ID: '+id);ids.add(id);
      const point=String(r.pointType||'surveillance').toLowerCase();
      if(!['hold','witness','review','surveillance'].includes(point))throw new Error('Invalid point type at row '+(i+1));
      return {id,activity:text(r.activity,'Activity'),reference:text(r.reference,'Procedure / drawing reference'),acceptance:text(r.acceptance,'Acceptance criterion'),pointType:point,responsible:text(r.responsible,'Responsible party'),record:text(r.record,'Required record')};
    });
  }
  function csv(rows){
    const safe=v=>{let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
    return rows.map(r=>r.map(safe).join(',')).join('\r\n');
  }
  root.MASAQualityManagement={inspect,closeNCR,detectionSampleSize,imr,validateITP,csv};
})(typeof globalThis!=='undefined'?globalThis:window);
