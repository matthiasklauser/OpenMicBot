(function(root){
"use strict";
function review(scene,contract,start,end,cable,geometry,proxy,anchor,steps=120){
 if(!Number.isInteger(steps)||steps<1||steps>10000)throw Error("Invalid sample count");
 const axes=["x","y","z","a"];
 for(const a of axes)if(!Number.isFinite(start[a])||!Number.isFinite(end[a]))throw Error("Invalid endpoint");
 const e=scene.rig.enclosure,m=e.margin,bounds={min:[-e.width/2+m,-e.height/2+m,m],max:[e.width/2-m,e.height/2-m,e.depth-m]};
 const hits=new Map();let maxLength=-Infinity,maxFraction=0;
 for(let i=0;i<=steps;i++){
  const t=i/steps,pose=Object.fromEntries(axes.map(a=>[a,start[a]+(end[a]-start[a])*t]));
  const route=anchor.evaluate(cable.waypoints,pose,cable.available_length);
  if(route.required_length_mm>maxLength){maxLength=route.required_length_mm;maxFraction=t;}
  const report=geometry.sceneCheck(scene,contract,pose);
  const p=proxy.evaluate(route.points,cable.diameter,cable.min_bend_radius,bounds);
  const warnings=[...route.warnings,...p.warnings,...proxy.componentOverlaps(p.segments,report.aabbs_mm).warnings.map(w=>"cable:segment:"+w.segment+":overlap:"+w.component)];
  for(const w of new Set(warnings)){
   if(!hits.has(w))hits.set(w,{warning:w,first_fraction:t,last_fraction:t,sample_count:0});
   const h=hits.get(w);h.last_fraction=t;h.sample_count++;
  }
 }
 return {warnings:[...hits.values()],samples:steps+1,max_required_length_mm:maxLength,max_length_fraction:maxFraction,min_remaining_length_mm:cable.available_length-maxLength,physically_verified:false,safe_motion_approved:false,limitations:["kinematic straight spans only","discrete samples may miss collisions","no tension, sag or motion approval"]};
}
const api={review};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBCableDynamicV09=api;
})(this);
