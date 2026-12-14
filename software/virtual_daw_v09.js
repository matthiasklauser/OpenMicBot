(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBVirtualDawV09=api;})(globalThis,function(){
"use strict";
const schema="openmicbot.virtual-daw-session.v0.9";
function create(library,presets,adapter,review=()=>{}){library=presets.validate(library);let session=null,index=0,pending=null,results=[],serial=0;const prefix='daw-'+Math.random().toString(36).slice(2)+'-';
function load(data){if(pending)throw Error("Pending capture");if(!data||data.schema!==schema||typeof data.name!=="string"||!data.name.trim()||!Array.isArray(data.sequence)||data.sequence.length<2||data.sequence.length>128)throw Error("Invalid session");const lib=presets.validate(library);for(const id of data.sequence)if(!lib.presets.some(p=>p.id===id))throw Error("Unknown preset");session={schema,name:data.name,sequence:[...data.sequence]};index=0;results=[];return status();}
function send(command,extra={}){const r=JSON.parse(adapter.handle(JSON.stringify({version:"0.9",id:prefix+(++serial),command,...extra})));if(!r.ok)throw Error(r.error);return r.state;}
function status(){return {session:session?{...session,sequence:[...session.sequence]}:null,index,pending:pending?{...pending}:null,results:results.map(r=>({...r})),virtual_only:true,safe_motion_approved:false};}
function next(){if(!session||pending||index>=session.sequence.length)throw Error("No next capture");const s=send("status");if(s.state!=="idle"||s.queued!==0)throw Error("Virtual controller must be idle");const p=presets.validate(library).presets.find(p=>p.id===session.sequence[index]);review(s.pose,p);send("enqueue",{target:p.pose});pending={preset:p.id,phase:"queued"};return status();}
function simulateCapture(){if(!pending)throw Error("No pending capture");const s=send("status");if(s.state!=="idle"||s.queued!==0||!s.pose)throw Error("Virtual movement not complete");const p=presets.validate(library).presets.find(p=>p.id===pending.preset);if(!["x","y","z","a"].every(k=>s.pose[k]===p.pose[k]))throw Error("Position mismatch");results.push({preset:p.id,label:"virtual capture marker "+(index+1),audio_recorded:false});index++;pending=null;return status();}
function checkpoint(codec){return codec.create(status(),library,presets);}
function restore(data,codec){if(session||pending)throw Error("Restore requires a new session");const c=codec.validate(data,presets);library=c.library;session=c.session;index=c.index;results=c.results;return status();}
return {load,next,simulateCapture,status,checkpoint,restore};}
return {schema,create};
});
