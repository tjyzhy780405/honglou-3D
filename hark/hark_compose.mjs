// hark 拼装工具：从现有网页模型（models/b/*.wasm，meshopt GLB）里按盒子“拆”出构件（三角形质心在盒内），
// 平移、绕 y 轴转 90° 的整数倍后，和程序化的方块件一起“拼”成新模型；同时把源模型 col.json 里落在盒内的碰撞框一并搬过来。
// 坐标一律用网页局部坐标（x、y 向上、z；= glTF 坐标），新景点正面朝 +z。
// 用法：node hark/hark_compose.mjs hark/sites/<id>.mjs   （配方模块 export default async (K)=>{...}）
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const require=createRequire(new URL('../blender/scripts/web/package.json',import.meta.url));
const {NodeIO}=require('@gltf-transform/core');const {ALL_EXTENSIONS}=require('@gltf-transform/extensions');
const {MeshoptDecoder,MeshoptEncoder}=require('meshoptimizer');const {weld,quantize,meshopt,prune,dedup}=require('@gltf-transform/functions');
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const COLP=ROOT+'/models/b/col.json';
const cache={};
async function src(id){if(cache[id])return cache[id];const doc=await io.readBinary(new Uint8Array(fs.readFileSync(ROOT+'/models/b/'+id+'.wasm')));
 const tris=[];// 解出全部三角形：{mat, matObj, p:[9], n:[9], c:[12]|null, uv:[6]|null}
 const mul=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
 const muln=(m,v)=>{const r=[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];const l=Math.hypot(...r)||1;return r.map(x=>x/l);};
 for(const node of doc.getRoot().listNodes()){const mesh=node.getMesh();if(!mesh)continue;const W=node.getWorldMatrix();
  for(const pr of mesh.listPrimitives()){const mo=pr.getMaterial();const mat=mo?.getName()||'M_未名';const P=pr.getAttribute('POSITION'),N=pr.getAttribute('NORMAL'),C=pr.getAttribute('COLOR_0'),U=pr.getAttribute('TEXCOORD_0');
   const I=pr.getIndices();const cnt=I?I.getCount():P.getCount();const e=[];
   const pc=[],nc=[],cc=C?[]:null,uc=U?[]:null;
   for(let i=0;i<P.getCount();i++){pc.push(mul(W,P.getElement(i,e)));nc.push(N?muln(W,N.getElement(i,e)):null);if(C){const c=C.getElement(i,e).slice();while(c.length<4)c.push(1);cc.push(c);}if(U)uc.push(U.getElement(i,e).slice());}
   for(let t=0;t<cnt;t+=3){const ix=[0,1,2].map(k=>I?I.getScalar(t+k):t+k);tris.push({mat,mo,p:ix.map(i=>pc[i]),n:ix.map(i=>nc[i]),c:cc&&ix.map(i=>cc[i]),uv:uc&&ix.map(i=>uc[i])});}}}
 return cache[id]=tris;}
const inBox=(q,b)=>q[0]>=b[0]&&q[0]<=b[3]&&q[1]>=b[1]&&q[1]<=b[4]&&q[2]>=b[2]&&q[2]<=b[5];
function rotY(v,k){k=((k%4)+4)%4;let [x,y,z]=v;for(let i=0;i<k;i++)[x,z]=[z,-x];return [x,y,z];}// 每次绕 y 轴 +90°（three.js rotation.y 正向：x→-z）

function lerpV(a,b,f){return a&&b?a.map((v,i)=>v+(b[i]-v)*f):a;}
function clipTri(t,box){let poly=[0,1,2].map(i=>({p:t.p[i],n:t.n[i],c:t.c&&t.c[i],uv:t.uv&&t.uv[i]}));
 for(const [ax,lim,sg] of [[0,box[0],1],[0,box[3],-1],[2,box[2],1],[2,box[5],-1]]){const out=[];const inside=v=>sg*(v.p[ax]-lim)>=0;
  for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length];const ia=inside(A),ib=inside(B);if(ia)out.push(A);
   if(ia!==ib){const f=(lim-A.p[ax])/(B.p[ax]-A.p[ax]);out.push({p:lerpV(A.p,B.p,f),n:A.n&&B.n?(x=>{const l=Math.hypot(...x)||1;return x.map(v=>v/l);})(lerpV(A.n,B.n,f)):A.n,c:lerpV(A.c,B.c,f),uv:lerpV(A.uv,B.uv,f)});}}
  poly=out;if(poly.length<3)return [];}
 const r=[];for(let i=1;i+1<poly.length;i++){const q=[poly[0],poly[i],poly[i+1]];r.push({mat:t.mat,mo:t.mo,p:q.map(v=>v.p),n:q.map(v=>v.n),c:t.c?q.map(v=>v.c):null,uv:t.uv?q.map(v=>v.uv):null});}return r;}
export class Kit{
 constructor(id){this.id=id;this.geo=new Map();this.cols=[];this.mats=new Map();this.log=[];}
 _g(mat){if(!this.geo.has(mat))this.geo.set(mat,{p:[],n:[],c:[],uv:[],hasC:false,hasUV:false});return this.geo.get(mat);}
 // 从 srcId 模型拆出盒 box=[x0,y0,z0,x1,y1,z1]（源局部坐标）内的三角形；opt.mat 正则只取这些材质；opt.not 排除材质；opt.ex 排除盒；
 // opt.k 绕 y 转 k×90°（先转后移），opt.at=[dx,dy,dz]；opt.ren={旧材质:新材质}；opt.col 同时搬碰撞框（默认 true），opt.colSrc 碰撞源 id。
 async take(srcId,box,opt={}){const T=await src(srcId);const k=opt.k||0,at=opt.at||[0,0,0];let n=0;
  const addTri=(K,t)=>{let mat=t.mat;if(opt.ren&&opt.ren[mat])mat=opt.ren[mat];if(!K.mats.has(mat))K.mats.set(mat,t.mo);
   const g=K._g(mat);for(let i=0;i<3;i++){const p=rotY(t.p[i],k);g.p.push(p[0]+at[0],p[1]+at[1],p[2]+at[2]);g.n.push(...(t.n[i]?rotY(t.n[i],k):[0,1,0]));
    if(t.c){g.hasC=true;g.c.push(...t.c[i]);}else g.c.push(1,1,1,1);if(t.uv){g.hasUV=true;g.uv.push(...t.uv[i]);}else g.uv.push(0,0);}};
  for(const t of T){if(opt.mat&&!opt.mat.test(t.mat))continue;if(opt.not&&opt.not.test(t.mat))continue;
   const m=[0,1,2].map(a=>(t.p[0][a]+t.p[1][a]+t.p[2][a])/3);if(!inBox(m,box))continue;if(opt.ex&&opt.ex.some(e=>Array.isArray(e)?inBox(m,e):(inBox(m,e.b)&&(!e.m||e.m.test(t.mat)))))continue;
   // clip：把伸出盒子 x/z 边界的三角形按盒面真正裁开（Sutherland–Hodgman，插值法线/顶点色/UV），防止长墙三角形斜着带进来
   if(opt.clip&&!t.p.every(q=>inBox(q,box))){for(const tt of clipTri(t,box)){addTri(this,tt);n++;}continue;}
   addTri(this,t);n++;}
  if(opt.col!==false){const C=JSON.parse(fs.readFileSync(COLP,'utf8'));let nc=0;
   for(const cid of [].concat(opt.colSrc||srcId)){for(const b of C[cid]||[]){const [lx,lz,hx,hz,top,bot]=b;const cy=(top+bot)/2;
     if(!inBox([lx,Math.min(Math.max(cy,box[1]),box[4]),lz],box))continue;if(opt.ex&&opt.ex.some(e=>Array.isArray(e)&&inBox([lx,cy,lz],e)))continue;
     const p=rotY([lx,0,lz],k);const sw=(((k%4)+4)%4)%2===1;this.cols.push([+(p[0]+at[0]).toFixed(3),+(p[2]+at[2]).toFixed(3),sw?hz:hx,sw?hx:hz,+(top+at[1]).toFixed(3),+(bot+at[1]).toFixed(3),...b.slice(6)]);nc++;}}
   this.log.push(`take ${srcId} ${JSON.stringify(box)} k=${k} at=${at} → ${n} tris, ${nc} cols`);}
  else this.log.push(`take ${srcId} ${JSON.stringify(box)} k=${k} at=${at} → ${n} tris`);
  return n;}
 // 程序化方块：box(材质, [x0,y0,z0,x1,y1,z1], {col:true|'walk', ry:弧度(绕中心)})
 box(mat,b,opt={}){const [x0,y0,z0,x1,y1,z1]=b;const cx=(x0+x1)/2,cz=(z0+z1)/2,ry=opt.ry||0,c=Math.cos(ry),s=Math.sin(ry);
  const R=(x,y,z)=>{const dx=x-cx,dz=z-cz;return [cx+dx*c+dz*s,y,cz-dx*s+dz*c];};const Rn=(x,y,z)=>[x*c+z*s,y,-x*s+z*c];
  const F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]]];
  this._quads(mat,F.map(f=>[...f.slice(0,4).map(v=>R(...v)),Rn(...f[4])]));
  if(opt.col){const w=opt.col==='walk';if(Math.abs(Math.sin(2*ry))<1e-6){const sw=Math.abs(Math.sin(ry))>0.5;this.cols.push([+cx.toFixed(3),+cz.toFixed(3),+((sw?z1-z0:x1-x0)/2).toFixed(3),+((sw?x1-x0:z1-z0)/2).toFixed(3),y1,y0,...(w?[1]:[])]);}
   else{/* 斜放：按外接矩形 */const hx=Math.abs((x1-x0)/2*c)+Math.abs((z1-z0)/2*s),hz=Math.abs((x1-x0)/2*s)+Math.abs((z1-z0)/2*c);this.cols.push([cx,cz,+hx.toFixed(3),+hz.toFixed(3),y1,y0,...(w?[1]:[])]);}}}
 _quads(mat,qs){const g=this._g(mat);for(const q of qs){const n=q[4];for(const i of [0,1,2,0,2,3]){g.p.push(...q[i]);g.n.push(...n);g.c.push(1,1,1,1);g.uv.push(0,0);}}}
 // 圆柱（竖直）
 cyl(mat,x,z,y0,y1,r,seg=12){const g=this._g(mat);for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;const p=a=>[x+Math.cos(a)*r,z+Math.sin(a)*r];const [ax,az]=p(a0),[bx,bz]=p(a1);const am=(a0+a1)/2,nn=[Math.cos(am),0,Math.sin(am)];
   for(const v of [[ax,y0,az],[bx,y1,bz],[bx,y0,bz],[ax,y0,az],[ax,y1,az],[bx,y1,bz]]){g.p.push(...v);g.n.push(...nn);g.c.push(1,1,1,1);g.uv.push(0,0);}
   for(const v of [[x,y1,z],[bx,y1,bz],[ax,y1,az]]){g.p.push(...v);g.n.push(0,1,0);g.c.push(1,1,1,1);g.uv.push(0,0);}}}
 // 开门洞：把挡人的碰撞框减去矩形 [x0,z0,x1,z1]（只动 bot<ymax 且 top>ymin 的非可走框）
 cut(x0,z0,x1,z1,ymin=-9,ymax=99){const out=[];for(const b of this.cols){const [cx,cz,hx,hz,top,bot,w]=b;const bx0=cx-hx,bx1=cx+hx,bz0=cz-hz,bz1=cz+hz;
   if(w||bx1<=x0||bx0>=x1||bz1<=z0||bz0>=z1||top<=ymin||bot>=ymax){out.push(b);continue;}
   const pc=(a,b2,c,d)=>{if(b2-a>0.02&&d-c>0.02)out.push([+((a+b2)/2).toFixed(3),+((c+d)/2).toFixed(3),+((b2-a)/2).toFixed(3),+((d-c)/2).toFixed(3),top,bot]);};
   pc(bx0,Math.min(bx1,x0),bz0,bz1);pc(Math.max(bx0,x1),bx1,bz0,bz1);pc(Math.max(bx0,x0),Math.min(bx1,x1),bz0,Math.min(bz1,z0));pc(Math.max(bx0,x0),Math.min(bx1,x1),Math.max(bz0,z1),bz1);}
  this.cols=out;}
 col(b,walk){const [x0,y0,z0,x1,y1,z1]=b;this.cols.push([(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,y1,y0,...(walk?[1]:[])]);}
 // 写出 models/b/<id>.wasm 与 col.json[<colId>]
 async write(id=this.id,colId=id){const doc=new (require('@gltf-transform/core').Document)();const buf=doc.createBuffer();const scene=doc.createScene();
  for(const [mat,g] of this.geo){if(!g.p.length)continue;const mo=this.mats.get(mat);const M=doc.createMaterial(mat);
   if(mo){M.setBaseColorFactor(mo.getBaseColorFactor());M.setRoughnessFactor(mo.getRoughnessFactor());M.setMetallicFactor(mo.getMetallicFactor());M.setDoubleSided(mo.getDoubleSided());M.setAlphaMode(mo.getAlphaMode());}
   else M.setBaseColorFactor([0.6,0.6,0.6,1]).setRoughnessFactor(0.9).setMetallicFactor(0);
   const pr=doc.createPrimitive().setMaterial(M).setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.p)).setBuffer(buf)).setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.n)).setBuffer(buf));
   if(g.hasC)pr.setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(new Float32Array(g.c)).setBuffer(buf));
   if(g.hasUV)pr.setAttribute('TEXCOORD_0',doc.createAccessor().setType('VEC2').setArray(new Float32Array(g.uv)).setBuffer(buf));
   const nm=id+'_'+mat.replace(/^M_/,'');const mesh=doc.createMesh(nm).addPrimitive(pr);scene.addChild(doc.createNode(nm).setMesh(mesh));}
  await doc.transform(weld(),prune({keepAttributes:true}),quantize(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  const out=ROOT+'/models/b/'+id+'.wasm';fs.writeFileSync(out,await io.writeBinary(doc));
  const C=JSON.parse(fs.readFileSync(COLP,'utf8'));C[colId]=this.cols.map(b=>b.map(v=>typeof v==='number'?+v.toFixed(3):v));fs.writeFileSync(COLP,JSON.stringify(C));
  let tri=0;for(const g of this.geo.values())tri+=g.p.length/9;
  console.log(`WROTE ${out} ${fs.statSync(out).size} bytes, ${tri} tris, ${this.geo.size} mats, ${this.cols.length} cols → col.json[${colId}]`);}
}
if(process.argv[2]){const m=await import(path.resolve(process.argv[2]));await m.default(Kit);}
