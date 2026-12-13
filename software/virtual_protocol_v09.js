(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBVirtualProtocolV09=api;})(globalThis,function(){
"use strict";
const version="0.9";
function create(controller){
 const seen=new Map();
 function handle(raw){
 let r;try{if(typeof raw!=="string"||raw.length>8192)throw Error();r=JSON.parse(raw);}catch{return JSON.stringify({version,id:null,ok:false,error:"INVALID_JSON",virtual_only:true});}
 const id=r&&typeof r.id==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(r.id)?r.id:null;
 const reply=(ok,extra)=>JSON.stringify({version,id,ok,...extra,virtual_only:true,safe_motion_approved:false});
 if(!id||r.version!==version||typeof r.command!=="string")return reply(false,{error:"INVALID_REQUEST"});
 if(seen.has(id)){const old=seen.get(id);return old.raw===raw?old.response:reply(false,{error:"ID_CONFLICT"});}
 let response;
 try{let state;switch(r.command){case "status":state=controller.snapshot();break;case "home":state=controller.home();break;case "enqueue":state=controller.enqueue(r.target);break;case "tick":state=controller.tick();break;case "stop":state=controller.stop();break;case "reset":state=controller.reset();break;default:return reply(false,{error:"UNKNOWN_COMMAND"});}response=reply(true,{state});}catch(e){response=reply(false,{error:"COMMAND_REJECTED",detail:String(e.message)});}
 seen.set(id,{raw,response});if(seen.size>256)seen.delete(seen.keys().next().value);return response;
 }
 return {handle};
}
return {version,create};
});
