// 把模型三角形导出成 /tmp/dump_<id>.bin（float32 x9 + 材质号）和 .json（材质表），给 hark_view.py 画俯视/正视草图
import {createRequire} from 'module';import fs from 'fs';
const require=createRequire(new URL('../blender/scripts/web/package.json',import.meta.url));
const {NodeIO}=require('@gltf-transform/core');const {ALL_EXTENSIONS}=require('@gltf-transform/extensions');const {MeshoptDecoder}=require('meshoptimizer');
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const f=process.argv[2];const id=f.split('/').pop().replace(/\.(wasm|glb)$/,'');const doc=await io.readBinary(new Uint8Array(fs.readFileSync(f)));
const mul=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
const mats=[],out=[];
for(const n of doc.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;const W=n.getWorldMatrix();for(const p of me.listPrimitives()){const mn=p.getMaterial()?.getName()||'?';let mi=mats.indexOf(mn);if(mi<0){mi=mats.length;mats.push(mn);}const bc=p.getMaterial()?.getBaseColorFactor()||[.6,.6,.6,1];mats[mi]={n:mn,c:bc};mats[mi]=mats[mi];
 const P=p.getAttribute('POSITION'),I=p.getIndices();const e=[];const V=[];for(let i=0;i<P.getCount();i++)V.push(mul(W,P.getElement(i,e)));const cnt=I?I.getCount():P.getCount();
 for(let t=0;t<cnt;t+=3){for(let k=0;k<3;k++)out.push(...V[I?I.getScalar(t+k):t+k]);out.push(mi);}}}
fs.writeFileSync('/tmp/dump_'+id+'.bin',Buffer.from(new Float32Array(out).buffer));fs.writeFileSync('/tmp/dump_'+id+'.json',JSON.stringify(mats.map(m=>typeof m==='string'?{n:m,c:[.6,.6,.6,1]}:m)));console.log(id,out.length/10,'tris');
