(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBVirtualMotionV09=api;})(globalThis,function(){
"use strict";
const axes=["x","y","z","a"];
function create(limits){
 for(const k of axes){const l=limits[k];if(!l||![l.min,l.max,l.home].every(Number.isFinite)||l.min>=l.max||l.home<l.min||l.home>l.max)throw Error("Invalid virtual axis "+k);}
 const bounds=JSON.parse(JSON.stringify(limits));let state="unhomed",pose=null,queue=[],fault=null,active=null,elapsed=0,completed=0;
 const valid=p=>p&&axes.every(k=>Number.isFinite(p[k])&&p[k]>=bounds[k].min&&p[k]<=bounds[k].max);
 const snapshot=()=>({state,pose:pose?{...pose}:null,queued:queue.length,fault,elapsed_s:elapsed,completed,active:!!active,endstops:pose?Object.fromEntries(axes.map(k=>[k,{min:pose[k]===bounds[k].min,max:pose[k]===bounds[k].max}])):null,virtual_only:true,safe_motion_approved:false});
 function home(){if(state!=="unhomed")throw Error("Home requires unhomed state");pose=Object.fromEntries(axes.map(k=>[k,bounds[k].home]));state="idle";return snapshot();}
 function enqueue(target){if(!["idle","running"].includes(state))throw Error("Virtual controller not ready");if(!valid(target))throw Error("Target outside virtual limits");if(queue.length>=32)throw Error("Queue full");queue.push(Object.fromEntries(axes.map(k=>[k,target[k]])));state="running";return snapshot();}
 function tick(){if(state!=="running")return snapshot();if(active)throw Error("Timed command active");pose=queue.shift();completed++;if(!queue.length)state="idle";return snapshot();}
 function advance(dt,planner,axisLimits){if(!Number.isFinite(dt)||dt<0)throw Error("Invalid virtual time increment");if(state!=="running")return snapshot();if(!active){const target=queue[0];if(axes.every(k=>target[k]===pose[k]))return tick();const plan=planner({...pose},{...target},axisLimits);if(!Number.isFinite(plan.duration_s)||plan.duration_s<=0||!Array.isArray(plan.samples)||plan.samples.length<2||plan.samples.some(p=>!valid(p.pose)))throw Error("Invalid virtual trajectory");active={plan,time:0};}
 const p=active.plan;const step=Math.min(dt,p.duration_s-active.time);active.time+=step;elapsed+=step;const index=Math.min(p.samples.length-2,Math.floor(active.time/p.duration_s*(p.samples.length-1))),a=p.samples[index],b=p.samples[index+1],f=Math.max(0,Math.min(1,(active.time-a.time_s)/(b.time_s-a.time_s)));pose=Object.fromEntries(axes.map(k=>[k,a.pose[k]+(b.pose[k]-a.pose[k])*f]));if(active.time>=p.duration_s){pose=queue.shift();active=null;completed++;if(!queue.length)state="idle";}return snapshot();}

 function stop(reason="virtual emergency stop"){queue=[];active=null;pose=null;fault=String(reason);state="fault";return snapshot();}
 function reset(){if(state!=="fault")throw Error("Reset requires fault");fault=null;state="unhomed";return snapshot();}
 return {snapshot,home,enqueue,tick,advance,stop,reset};
}
return {create};
});
