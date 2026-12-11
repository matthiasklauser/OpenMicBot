/* Offline static cable proxy; no routing, bend or motion certification. */
(function(root){"use strict";
function evaluate(points,diameter,minBendRadius,bounds){
 if(!Array.isArray(points)||points.length<2||points.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw Error("Expected finite 3D cable points");
 if(!Number.isFinite(diameter)||diameter<=0||!Number.isFinite(minBendRadius)||minBendRadius<=0)throw Error("Expected positive cable dimensions");
 if(!bounds||![bounds.min,bounds.max].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||bounds.min.some((v,i)=>v>=bounds.max[i]))throw Error("Invalid enclosure bounds");
 const r=diameter/2,warnings=[],segments=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  if(Math.hypot(...a.map((v,j)=>v-b[j]))===0)throw Error("Duplicate adjacent cable points");
  const box={min:a.map((v,j)=>Math.min(v,b[j])-r),max:a.map((v,j)=>Math.max(v,b[j])+r)};
  segments.push(box);
  if(box.min.some((v,j)=>v<bounds.min[j])||box.max.some((v,j)=>v>bounds.max[j]))warnings.push("cable:segment:"+i+":outside_enclosure");
 }
 for(let i=1;i<points.length-1;i++){
  const a=points[i].map((v,j)=>v-points[i-1][j]),b=points[i+1].map((v,j)=>v-points[i][j]);
  const la=Math.hypot(...a),lb=Math.hypot(...b);
  const angle=Math.acos(Math.max(-1,Math.min(1,a.reduce((s,v,j)=>s+v*b[j],0)/(la*lb))));
  if(angle>1e-8&&minBendRadius*Math.tan(angle/2)>Math.min(la,lb))warnings.push("cable:vertex:"+i+":insufficient_bend_space");
 }
 return {segments,warnings,safe_motion_approved:false,physically_verified:false,limitations:["straight segment proxies only","local bend-space estimate, not a continuous routed curve","no cable dynamics or connector loads"]};
}
const api={evaluate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBCableProxyV09=api;
})(this);
