/* OpenMicBot v0.4 – additional mechanical envelope audit.
 * Wraps v0.3's exterior mic/XLR check; does NOT command hardware.
 * X horizontal, Y up, Z depth; the yaw shaft is world +Y.
 */
(function(root){
"use strict";
const core=(typeof module!=="undefined"&&module.exports)?require("./mechanical_layout.js"):root.OMB3;
if(!core)throw Error("Mechanical v0.3 core must be loaded first.");
function box(cx,cy,cz,dx,dy,dz){
 return [[cx-dx/2,cx+dx/2],[cy-dy/2,cy+dy/2],[cz-dz/2,cz+dz/2]];
}
function flags(name,b,c){
 const m=c.margin,lims=[[-c.width/2+m,c.width/2-m],[-c.height/2+m,c.height/2-m],[m,c.depth-m]];
 let out=[];
 for(let i=0;i<3;i++){
  const ax=["x","y","z"][i];
  if(b[i][0]<lims[i][0]-1e-8)out.push(name+":"+ax+"_low");
  if(b[i][1]>lims[i][1]+1e-8)out.push(name+":"+ax+"_high");
 }return out;
}
function audit(p,mic,connector,c=core.config){
 const ext=core.check(p,mic,connector,c), warnings=new Set(ext.warnings);
 // Reference X/Y bridge, Z slider and Y-axis cassette from existing v0.3 CAD.
 const rigid={
  portal_reference:box(0,0,62,400,684,20),
  z_stage_reference:box(p.x,p.y,180,96,38,180),
  yaw_cassette_reference:box(p.x,p.y,p.z,75,75,75)
 };
 for(const [name,b] of Object.entries(rigid))for(const hit of flags(name,b,c))warnings.add(hit);
 return {warnings:[...warnings].sort(),parts:ext.parts,ranges:ext.ranges,rigid,
  safe_motion_approved:false,verified_measurements:false};
}
function sweep(start,end,mic,connector,steps=120,c=core.config){
 if(!Number.isInteger(steps)||steps<1||steps>10000)throw Error("Invalid sample count");
 const hits=new Set();
 for(let i=0;i<=steps;i++){
  const t=i/steps,p={};
  for(const k of ["x","y","z","a"])p[k]=start[k]+t*(end[k]-start[k]);
  audit(p,mic,connector,c).warnings.forEach(w=>hits.add(w));
 }
 return [...hits].sort();
}
const api={box,audit,sweep};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMB4=api;
})(this);
