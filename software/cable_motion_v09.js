(function(root){
"use strict";
function review(scene,contract,start,end,cable,geometry,proxy,steps=120){
 if(!Number.isInteger(steps)||steps<1||steps>10000)throw Error("Invalid sample count");
 const axes=["x","y","z","a"];
 for(const a of axes)if(!Number.isFinite(start[a])||!Number.isFinite(end[a]))throw Error("Invalid endpoint");
 const e=scene.rig.enclosure,m=e.margin;
 const route=proxy.evaluate(cable.points,cable.diameter,cable.min_bend_radius,{min:[-e.width/2+m,-e.height/2+m,m],max:[e.width/2-m,e.height/2-m,e.depth-m]});
 const hits=new Map();
 for(let i=0;i<=steps;i++){
  const t=i/steps,pose=Object.fromEntries(axes.map(a=>[a,start[a]+(end[a]-start[a])*t]));
  const report=geometry.sceneCheck(scene,contract,pose);
  for(const w of proxy.componentOverlaps(route.segments,report.aabbs_mm).warnings){
   const key=JSON.stringify([w.segment,w.component]);
   if(!hits.has(key))hits.set(key,{...w,first_fraction:t,last_fraction:t,sample_count:0});
   const hit=hits.get(key);hit.last_fraction=t;hit.sample_count++;
  }
 }
 return {warnings:route.warnings,overlaps:[...hits.values()],samples:steps+1,physically_verified:false,safe_motion_approved:false,limitations:["fixed world-space cable only","discrete pose samples may miss collisions","no cable deformation or motion approval"]};
}
const api={review};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBCableMotionV09=api;
})(this);
