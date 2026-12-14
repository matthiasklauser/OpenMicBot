(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBYStopProxyV09=api;})(globalThis,function(){
"use strict";
function build(input,envelope){const r=envelope.review(input);const keys=["center_x_mm","center_z_mm","carriage_width_mm","carriage_depth_mm","stop_width_mm","stop_depth_mm","stop_thickness_mm"];const missing=[...r.missing];for(const k of keys){const n=input[k];if(n==null)missing.push(k);else if(!Number.isFinite(n)||(!k.startsWith("center_")&&n<=0))throw Error("Invalid "+k);}
const boxes=[];if(!missing.length){const v=r.inputs,x=input.center_x_mm,z=input.center_z_mm,b=v.carriage_below_mm,a=v.carriage_above_mm,t=input.stop_thickness_mm;if(a+b<=0)throw Error("Carriage height must be positive");function box(id,y,w,h,d){const min=[x-w/2,y,z-d/2],max=[x+w/2,y+h,z+d/2];if(![...min,...max].every(Number.isFinite)||min.some((n,i)=>n>=max[i]))throw Error("Invalid proxy extent");boxes.push({id,min,max});}
box("carriage_lower",v.lower_stop_mm-b,input.carriage_width_mm,a+b,input.carriage_depth_mm);box("carriage_upper",v.upper_stop_mm-b,input.carriage_width_mm,a+b,input.carriage_depth_mm);box("stop_lower",v.lower_stop_mm-b-t,input.stop_width_mm,t,input.stop_depth_mm);box("stop_upper",v.upper_stop_mm+a,input.stop_width_mm,t,input.stop_depth_mm);}
return {schema:"openmicbot.y-stop-proxy.v0.9",missing,boxes,screen:r,review_only:true,physically_verified:false,safe_motion_approved:false};}
return {build};
});
