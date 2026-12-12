(function(root){
"use strict";
function suggest(scene,contract,start,end,cable,geometry,proxy,anchor,dynamic,steps=24){
 const e=scene.rig.enclosure,r=cable.diameter/2,clear=e.margin+r+cable.min_bend_radius;
 const x=e.width/2-clear,y=e.height/2-clear,z=e.depth-clear;
 if(!(x>0&&y>0&&z>clear))throw Error("Insufficient enclosure space for routing candidates");
 const fixed={frame:"world",point:cable.fixed_point},moving={frame:"yaw",point:cable.moving_point};
 const routes=[[fixed,moving]];
 for(const sx of [-1,1])for(const sy of [-1,1]){
  routes.push([fixed,{frame:"world",point:[sx*x,sy*y,z]},moving]);
  routes.push([fixed,{frame:"world",point:[sx*x,sy*y,clear]},{frame:"world",point:[sx*x,sy*y,z]},moving]);
 }
 const candidates=[];
 for(let i=0;i<routes.length;i++){
  try{
   const report=dynamic.review(scene,contract,start,end,{...cable,waypoints:routes[i]},geometry,proxy,anchor,steps);
   candidates.push({index:i,waypoints:routes[i],report,warning_samples:report.warnings.reduce((n,w)=>n+w.sample_count,0)});
  }catch(err){candidates.push({index:i,waypoints:routes[i],error:err.message});}
 }
 const ranked=candidates.filter(c=>c.report).sort((a,b)=>a.warning_samples-b.warning_samples||a.report.max_required_length_mm-b.report.max_required_length_mm||a.index-b.index);
 return {candidates,best:ranked[0]||null,physically_verified:false,safe_motion_approved:false,limitations:["finite candidate search, not an optimal routing solver","intended contacts may be flagged","sampled kinematic geometry only"]};
}
const api={suggest};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBCableRouteV09=api;
})(this);
