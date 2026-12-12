(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBBomV09=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
function requirements(rig){
 const e=rig.enclosure,s=rig.structure;
 const w=e.width-2*s.side_inset,h=e.height-2*s.top_inset;
 if(![w,h,s.stage_length].every(n=>Number.isFinite(n)&&n>0))throw Error("Invalid reference spans");
 return [{id:"extrusion",count:5,reference_lengths_mm:[h,h,w,w,w]},{id:"linear_rail",count:3,reference_lengths_mm:[w,h,s.stage_length]},{id:"stepper_motor",count:4},{id:"controller",count:1},{id:"original_mic_clip",count:1}];
}
function reconcile(req,stock){
 const map=new Map();
 for(const x of stock){if(map.has(x.id)||typeof x.id!=="string"||(x.count!==null&&(!Number.isInteger(x.count)||x.count<0)))throw Error("Invalid stock record");map.set(x.id,x);}
 return req.map(r=>{const x=map.get(r.id),n=x&&x.condition==="verified"&&x.evidence?x.count:null;return {...r,verified_available:n,shortfall:n===null?null:Math.max(0,r.count-n)};});
}
function csv(rows){const quote=x=>'"'+String(x==null?"":x).replace(/"/g,'""')+'"';return ["id,required,verified_available,shortfall,reference_lengths_mm",...rows.map(r=>[r.id,r.count,r.verified_available,r.shortfall,(r.reference_lengths_mm||[]).join(";")].map(quote).join(","))].join("\r\n");}
return {requirements,reconcile,csv};
});
