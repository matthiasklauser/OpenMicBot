(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBPositionPresetsV09=api;})(globalThis,function(){
"use strict";
const schema="openmicbot.position-presets.v0.9",axes=["x","y","z","a"];
function validate(data){if(!data||data.schema!==schema||!Array.isArray(data.presets)||data.presets.length>128)throw Error("Invalid preset library");const ids=new Set();return {schema,presets:data.presets.map(p=>{if(!p||typeof p.id!=="string"||!/^[A-Za-z0-9_-]{1,64}$/.test(p.id)||ids.has(p.id)||typeof p.name!=="string"||!p.name.trim()||p.name.length>120||!p.pose||!axes.every(k=>Number.isFinite(p.pose[k])))throw Error("Invalid position preset");ids.add(p.id);return {id:p.id,name:p.name.trim(),pose:Object.fromEntries(axes.map(k=>[k,p.pose[k]])),verified:false};})};}
function upsert(data,preset){const lib=validate(data);return validate({schema,presets:[...lib.presets.filter(p=>p.id!==preset.id),preset]});}
function remove(data,id){const lib=validate(data);return {schema,presets:lib.presets.filter(p=>p.id!==id)};}
function request(data,presetId,requestId){const p=validate(data).presets.find(p=>p.id===presetId);if(!p)throw Error("Unknown preset");if(typeof requestId!=="string"||!/^[A-Za-z0-9_-]{1,64}$/.test(requestId))throw Error("Invalid request ID");return {version:"0.9",id:requestId,command:"enqueue",target:p.pose};}
return {schema,validate,upsert,remove,request};
});
