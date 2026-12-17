(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBPositionPresetsV09=api;})(globalThis,function(){
"use strict";
const schema="openmicbot.position-presets.v0.9",axes=["x","y","z","a"];
function take(value){
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Invalid recording notes");
 const result={};
 for(const [key,limit] of Object.entries({project:100,song:100,track:100,tags:200,notes:2000,rating:1})){
  const text=value[key]??"";
  if(typeof text!=="string"||text.length>limit)throw Error("Invalid "+key);
  if(text.trim())result[key]=text.trim();
 }
 if(result.rating&&!/^[1-5]$/.test(result.rating))throw Error("Invalid rating");
 if(value.audio!==undefined){
  const {name,id}=value.audio||{};
  if(typeof name!=="string"||!name||name.length>255||typeof id!=="string"||!/^[a-f0-9]{32}$/.test(id))throw Error("Invalid audio reference");
  result.audio={id,name};
 }
 return result;
}
function validate(data){if(!data||data.schema!==schema||!Array.isArray(data.presets)||data.presets.length>128)throw Error("Invalid preset library");const ids=new Set();return {schema,presets:data.presets.map(p=>{if(!p||typeof p.id!=="string"||!/^[A-Za-z0-9_-]{1,64}$/.test(p.id)||ids.has(p.id)||typeof p.name!=="string"||!p.name.trim()||p.name.length>120||!p.pose||!axes.every(k=>Number.isFinite(p.pose[k])))throw Error("Invalid position preset");ids.add(p.id);if(p.speaker!==undefined&&(!Number.isInteger(p.speaker)||p.speaker<0||p.speaker>15))throw Error("Invalid speaker index");return {...(p.take===undefined?{}:{take:take(p.take)}),...(p.speaker===undefined?{}:{speaker:p.speaker}),id:p.id,name:p.name.trim(),pose:Object.fromEntries(axes.map(k=>[k,p.pose[k]])),context:context(p.context),verified:false};})};}
function context(c){if(c==null)return null;if(typeof c!=="string"||!c.length||c.length>32768)throw Error("Invalid preset context");return c;}
function review(p,current,travel){const preset=validate({schema,presets:[p]}).presets[0],warnings=[];if(preset.context===null)warnings.push("Missing saved scene context");else if(preset.context!==context(current))warnings.push("Scene context differs");for(const k of axes){const b=travel[k];if(!Array.isArray(b)||b.length!==2||!b.every(Number.isFinite)||b[0]>=b[1])throw Error("Invalid travel limits");if(preset.pose[k]<b[0]||preset.pose[k]>b[1])warnings.push(k+" outside configured travel");}return {compatible:warnings.length===0,warnings,physically_verified:false,safe_motion_approved:false};}
function upsert(data,preset){const lib=validate(data);return validate({schema,presets:[...lib.presets.filter(p=>p.id!==preset.id),preset]});}
function remove(data,id){const lib=validate(data);return {schema,presets:lib.presets.filter(p=>p.id!==id)};}
function request(data,presetId,requestId){const p=validate(data).presets.find(p=>p.id===presetId);if(!p)throw Error("Unknown preset");if(typeof requestId!=="string"||!/^[A-Za-z0-9_-]{1,64}$/.test(requestId))throw Error("Invalid request ID");return {version:"0.9",id:requestId,command:"enqueue",target:p.pose};}
return {schema,validate,upsert,remove,request,review};
});
