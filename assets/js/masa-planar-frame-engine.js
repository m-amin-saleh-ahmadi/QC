(function(root){
'use strict';
const finite=(v,k)=>{if(!Number.isFinite(v))throw new Error(k+' must be finite.');return v;};
const positive=(v,k)=>{finite(v,k);if(v<=0)throw new Error(k+' must be greater than zero.');return v;};
function zeros(n,m){return Array.from({length:n},()=>Array(m).fill(0));}
function transpose(A){return A[0].map((_,j)=>A.map(r=>r[j]));}
function multiply(A,B){const C=zeros(A.length,B[0].length);for(let i=0;i<A.length;i++)for(let k=0;k<B.length;k++)for(let j=0;j<B[0].length;j++)C[i][j]+=A[i][k]*B[k][j];return C;}
function solve(A,b){
 const n=b.length,M=A.map((r,i)=>r.slice().concat([b[i]]));
 let scale=0;for(const row of A)for(const x of row)scale=Math.max(scale,Math.abs(x));
 if(!scale)throw new Error('Frame stiffness matrix is zero.');
 for(let k=0;k<n;k++){
  let p=k;for(let i=k+1;i<n;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;
  if(Math.abs(M[p][k])<scale*1e-12)throw new Error('Singular or unstable frame model: check supports, connectivity and mechanisms.');
  [M[k],M[p]]=[M[p],M[k]];
  const pivot=M[k][k];for(let j=k;j<=n;j++)M[k][j]/=pivot;
  for(let i=0;i<n;i++){if(i===k)continue;const q=M[i][k];if(q===0)continue;for(let j=k;j<=n;j++)M[i][j]-=q*M[k][j];}
 }
 return M.map(r=>r[n]);
}
function matVec(A,x){return A.map(r=>r.reduce((sum,v,j)=>sum+v*x[j],0));}
function analyze2DFrame({nodes,elements,nodalLoads=[]}){
 if(!Array.isArray(nodes)||nodes.length<2)throw new Error('At least two nodes are required.');
 if(!Array.isArray(elements)||elements.length<1)throw new Error('At least one frame element is required.');
 const ids=new Map();nodes.forEach((n,i)=>{if(!n||n.id===undefined||ids.has(String(n.id)))throw new Error('Node IDs must be present and unique.');finite(n.x_m,'Node x');finite(n.y_m,'Node y');if(!Array.isArray(n.restraints)||n.restraints.length!==3||n.restraints.some(v=>typeof v!=='boolean'))throw new Error('Each node needs three boolean restraints [ux, uy, rz].');ids.set(String(n.id),i);});
 const ndof=nodes.length*3,K=zeros(ndof,ndof),F=Array(ndof).fill(0),prepared=[];
 const elementIds=new Set();
 for(const e of elements){
  if(!e||e.id===undefined||elementIds.has(String(e.id)))throw new Error('Element IDs must be present and unique.');elementIds.add(String(e.id));
  const ii=ids.get(String(e.i)),jj=ids.get(String(e.j));if(ii===undefined||jj===undefined||ii===jj)throw new Error('Element endpoints must reference two different existing nodes.');
  const E=positive(e.elasticModulus_GPa,'Element E')*1e9,A=positive(e.area_m2,'Element area'),I=positive(e.inertia_m4,'Element inertia');
  const dx=nodes[jj].x_m-nodes[ii].x_m,dy=nodes[jj].y_m-nodes[ii].y_m,L=Math.hypot(dx,dy);positive(L,'Element length');
  const c=dx/L,ss=dy/L,EA=E*A/L,EI=E*I;
  const k=zeros(6,6),a=12*EI/(L**3),b=6*EI/(L**2),d=4*EI/L,f=2*EI/L;
  const vals=[[EA,0,0,-EA,0,0],[0,a,b,0,-a,b],[0,b,d,0,-b,f],[-EA,0,0,EA,0,0],[0,-a,-b,0,a,-b],[0,b,f,0,-b,d]];
  for(let r=0;r<6;r++)for(let q=0;q<6;q++)k[r][q]=vals[r][q];
  const T=zeros(6,6),block=[[c,ss,0],[-ss,c,0],[0,0,1]];
  for(let r=0;r<3;r++)for(let q=0;q<3;q++){T[r][q]=block[r][q];T[r+3][q+3]=block[r][q];}
  const kg=multiply(transpose(T),multiply(k,T)),dofs=[ii*3,ii*3+1,ii*3+2,jj*3,jj*3+1,jj*3+2];
  for(let r=0;r<6;r++)for(let q=0;q<6;q++)K[dofs[r]][dofs[q]]+=kg[r][q];
  prepared.push({id:e.id,i:ii,j:jj,L,c,s:ss,k,T,dofs});
 }
 for(const load of nodalLoads){const i=ids.get(String(load.nodeId));if(i===undefined)throw new Error('Nodal load references unknown node '+load.nodeId+'.');F[i*3]+=finite(load.fx_kN??0,'Nodal Fx')*1000;F[i*3+1]+=finite(load.fy_kN??0,'Nodal Fy')*1000;F[i*3+2]+=finite(load.moment_kNm??0,'Nodal moment')*1000;}
 const free=[],fixed=[];nodes.forEach((n,i)=>n.restraints.forEach((r,d)=>(r?fixed:free).push(i*3+d)));
 if(!free.length)throw new Error('The model has no free degrees of freedom.');
 const Kff=free.map(i=>free.map(j=>K[i][j])),Ff=free.map(i=>F[i]),uf=solve(Kff,Ff),u=Array(ndof).fill(0);free.forEach((d,i)=>u[d]=uf[i]);
 const reactions=matVec(K,u).map((v,i)=>v-F[i]);
 const nodeResults=nodes.map((n,i)=>({id:n.id,ux_m:u[i*3],uy_m:u[i*3+1],rotation_rad:u[i*3+2],reactionFx_kN:reactions[i*3]/1000,reactionFy_kN:reactions[i*3+1]/1000,reactionMz_kNm:reactions[i*3+2]/1000}));
 const memberResults=prepared.map(e=>{const dg=e.dofs.map(i=>u[i]),dl=matVec(e.T,dg),fl=matVec(e.k,dl);return {id:e.id,length_m:e.L,localEndForces:{Ni_kN:fl[0]/1000,Vi_kN:fl[1]/1000,Mi_kNm:fl[2]/1000,Nj_kN:fl[3]/1000,Vj_kN:fl[4]/1000,Mj_kNm:fl[5]/1000}};});
 return {method:'2D linear-elastic direct stiffness method; Euler-Bernoulli frame elements',units:'m, kN, kN·m, rad',nodes:nodeResults,elements:memberResults,assumptions:['Planar frame only; 3 DOF per node.','Prismatic Euler–Bernoulli members; linear elastic material; small displacements.','Nodal point loads only; no member distributed loads, thermal loads, support settlements or releases.','No P-Delta, geometric nonlinearity, plasticity, material nonlinearity, shear deformation, buckling checks or design code resistance checks.','Supports are ideal fixed/free DOFs; connection rigidity must be represented by the model.']};
}
root.MASAPlanarFrameEngine=Object.freeze({version:'1.0.0',analyze2DFrame});
})(typeof window!=='undefined'?window:globalThis);
