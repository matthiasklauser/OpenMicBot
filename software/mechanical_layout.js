/* OpenMicBot v0.3 XYZA layout engine. No hardware/network/API access.
 * Logical X horizontal, Y up, Z depth away from grille, A yaw around Y.
 * Only exterior mic and connector rectangular boxes; no mic clip/cable/gantry collisions.
 */
(function(root){
"use strict";
const cfg={
  width:460,height:720,depth:300,margin:10,speakerCenters:[-175,175],
  travel:{x:[-120,120],y:[-240,240],z:[30,96],a:[-60,60]},
  mics:{SM57:{length:157,width:32,height:32,side:false},
        MD421:{length:215,width:49,height:46,side:false},
        e906:{length:134.1,width:55.1,height:34,side:true}},
  straightExtension:80,angleExtension:28,sideExtension:75
};
function rotate(x,z,a){
 const rad=a*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
 return [x*c+z*s,-x*s+z*c];
}
function box(x,y,z,halfX,halfY,halfZ,a){
 const pts=[];for(const dx of [-halfX,halfX])
 for(const dy of [-halfY,halfY])
 for(const dz of [-halfZ,halfZ]){
  const [rx,rz]=rotate(dx,dz,a);
  pts.push([x+rx,y+dy,z+rz]);
 }return pts;
}
function bodyParts(p,mic,connector,config=cfg){
 const m=config.mics[mic];if(!m)throw Error("Unknown mic");
 if(connector!=="straight"&&connector!=="right-angle")throw Error("Unknown connector");
 let parts={};
 const extension=connector==="straight"?config.straightExtension:config.angleExtension;
 if(m.side){
  parts.microphone=box(p.x,p.y,p.z,m.width/2,m.length/2,m.height/2,p.a);
  parts.xlr=box(p.x,p.y-m.length/2-extension/2,p.z,11,extension/2,12,p.a);
  if(connector==="right-angle"){
   const half=config.sideExtension/2,[rx,rz]=rotate(half,0,p.a);
   parts.xlr_elbow=box(p.x+rx,p.y-m.length/2-20,p.z+rz,half,11,11,p.a);
  }
 }else{
  const rear=m.length-18,center=(rear-18)/2;
  const [rx,rz]=rotate(0,center,p.a);
  parts.microphone=box(p.x+rx,p.y,p.z+rz,m.width/2,m.height/2,m.length/2,p.a);
  const [px,pz]=rotate(0,rear+extension/2,p.a);
  parts.xlr=box(p.x+px,p.y,p.z+pz,11,11,extension/2,p.a);
  if(connector==="right-angle"){
   const half=config.sideExtension/2,[sx,sz]=rotate(half,rear+15,p.a);
   parts.xlr_elbow=box(p.x+sx,p.y,p.z+sz,half,11,11,p.a);
  }
 }return parts;
}
function check(p,mic,connector,config=cfg){
 const hits=[];for(const axis of ["x","y","z","a"]){
  const [lo,hi]=config.travel[axis];
  if(p[axis]<lo||p[axis]>hi)hits.push("axis_range:"+axis);
 }
 const limits=[
 [-config.width/2+config.margin,config.width/2-config.margin],
 [-config.height/2+config.margin,config.height/2-config.margin],
 [config.margin,config.depth-config.margin]
 ];
 const parts=bodyParts(p,mic,connector,config),ranges={};
 for(const [name,pts] of Object.entries(parts)){
  const low=[0,1,2].map(i=>Math.min(...pts.map(v=>v[i])));
  const high=[0,1,2].map(i=>Math.max(...pts.map(v=>v[i])));
  ranges[name]={min:low,max:high};
  ["x","y","z"].forEach((axis,i)=>{
   if(low[i]<limits[i][0]-1e-8)hits.push(name+":"+axis+"_low");
   if(high[i]>limits[i][1]+1e-8)hits.push(name+":"+axis+"_high");
  });
 }
 return {warnings:[...new Set(hits)].sort(),ranges,parts,
         safe_motion_approved:false};
}
function sweep(start,end,mic,connector,steps=120,config=cfg){
 const hits=new Set();
 for(let i=0;i<=steps;i++){
  const t=i/steps,p={};
  for(const k of ["x","y","z","a"])p[k]=start[k]+(end[k]-start[k])*t;
  check(p,mic,connector,config).warnings.forEach(v=>hits.add(v));
 }
 return [...hits].sort();
}
const api={config:cfg,rotate,box,bodyParts,check,sweep};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMB3=api;
})(this);
