(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBVirtualMotionV09=api;})(globalThis,function(){
"use strict";
const axes=["x","y","z","a"];
function create(limits){
 for(const k of axes){const l=limits[k];if(!l||![l.min,l.max,l.home].every(Number.isFinite)||l.min>=l.max||l.home<l.min||l.home>l.max)throw Error("Invalid virtual axis "+k);}
 const bounds=JSON.parse(JSON.stringify(limits));let state="unhomed",pose=null,queue=[],fault=null;
 const valid=p=>p&&axes.every(k=>Number.isFinite(p[k])&&p[k]>=bounds[k].min&&p[k]<=bounds[k].max);
 const snapshot=()=>({state,pose:pose?{...pose}:null,queued:queue.length,fault,virtual_only:true,safe_motion_approved:false});
 function home(){if(state!=="unhomed")throw Error("Home requires unhomed state");pose=Object.fromEntries(axes.map(k=>[k,bounds[k].home]));state="idle";return snapshot();}
 function enqueue(target){if(!["idle","running"].includes(state))throw Error("Virtual controller not ready");if(!valid(target))throw Error("Target outside virtual limits");if(queue.length>=32)throw Error("Queue full");queue.push(Object.fromEntries(axes.map(k=>[k,target[k]])));state="running";return snapshot();}
 function tick(){if(state!=="running")return snapshot();pose=queue.shift();if(!queue.length)state="idle";return snapshot();}
 function stop(reason="virtual emergency stop"){queue=[];pose=null;fault=String(reason);state="fault";return snapshot();}
 function reset(){if(state!=="fault")throw Error("Reset requires fault");fault=null;state="unhomed";return snapshot();}
 return {snapshot,home,enqueue,tick,stop,reset};
}
return {create};
});
