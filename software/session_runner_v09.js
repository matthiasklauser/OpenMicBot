(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBSessionRunnerV09=api;})(globalThis,function(){
"use strict";
function create(session,controller,settleMs=500,motion=null){if(motion&&(typeof motion.planner!=="function"||!motion.limits))throw Error("Invalid timed motion configuration");if(!Number.isFinite(settleMs)||settleMs<0||settleMs>60000)throw Error("Invalid settling time");let mode="ready",phase="next",remaining=settleMs,error=null;
function status(){const s=session.status();return {mode,phase,remaining_ms:remaining,index:s.index,total:s.session?.sequence.length??0,error,virtual_only:true,safe_motion_approved:false};}
function start(){if(!["ready","paused"].includes(mode))throw Error("Runner cannot start");mode="running";return status();}
function pause(){if(mode==="running")mode="paused";return status();}
function abort(){if(["running","paused","ready"].includes(mode)){mode="aborted";controller.stop("Virtual session aborted");}return status();}
function step(dt){if(!Number.isFinite(dt)||dt<0)throw Error("Invalid elapsed time");if(mode!=="running")return status();try{const s=session.status();if(!s.session)throw Error("No session");if(s.index===s.session.sequence.length){mode="complete";return status();}if(phase==="next"){if(s.pending)throw Error("Existing pending capture");session.next();phase="move";}else if(phase==="move"){const c=controller.snapshot();if(c.state==="running"){if(motion)controller.advance(dt/1000,motion.planner,motion.limits);else controller.tick();}else if(c.state==="idle"&&c.queued===0){phase="settle";remaining=settleMs;}else throw Error("Virtual controller unavailable");}else if(phase==="settle"){const c=controller.snapshot();if(c.state!=="idle"||c.queued!==0)throw Error("Controller changed during settling");remaining=Math.max(0,remaining-dt);if(remaining===0){const done=session.simulateCapture();phase="next";if(done.index===done.session.sequence.length)mode="complete";}}}catch(e){error=e.message;mode="fault";controller.stop("Virtual session fault: "+error);}return status();}
return {start,pause,abort,step,status};}
return {create};
});
