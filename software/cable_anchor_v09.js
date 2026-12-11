(function(root){
"use strict";
function resolve(waypoints,pose){
 if(!Array.isArray(waypoints)||waypoints.length<2)throw Error("At least two waypoints required");
 for(const a of ["x","y","z","a"])if(!Number.isFinite(pose[a]))throw Error("Invalid pose");
 const angle=pose.a*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 return waypoints.map(w=>{
  if(!w||!Array.isArray(w.point)||w.point.length!==3||!w.point.every(Number.isFinite))throw Error("Invalid waypoint");
  const [x,y,z]=w.point;
  if(w.frame==="world")return [x,y,z];
  if(w.frame==="yaw")return [pose.x+c*x+s*z,pose.y+y,pose.z-s*x+c*z];
  throw Error("Unknown waypoint frame");
 });
}
function length(points){return points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(...p.map((v,j)=>v-points[i][j])),0);}
function evaluate(waypoints,pose,availableLength){
 if(!Number.isFinite(availableLength)||availableLength<=0)throw Error("Invalid available cable length");
 const points=resolve(waypoints,pose),required=length(points);
 return {points,required_length_mm:required,remaining_length_mm:availableLength-required,warnings:required>availableLength?["cable:insufficient_length"]:[],physically_verified:false,safe_motion_approved:false,limitations:["straight waypoint spans only","no sag, tension or bend simulation"]};
}
const api={resolve,evaluate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBCableAnchorV09=api;
})(this);
