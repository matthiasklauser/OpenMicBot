(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBDawExchangeV09=api;})(globalThis,function(){
"use strict";
const schema="openmicbot.offline-daw-exchange.v0.9";
function label(v){if(typeof v!=="string"||!v.trim()||v.length>120||/[\x00-\x1f\x7f]/.test(v))throw Error("Invalid label");return v.trim();}
function validate(data,presets,codec){if(!data||data.schema!==schema||!Array.isArray(data.takes))throw Error("Invalid DAW exchange");const checkpoint=codec.validate(data.checkpoint,presets);if(data.takes.length!==checkpoint.index)throw Error("Take count mismatch");const takes=data.takes.map((t,i)=>{if(!t||t.index!==i||t.preset!==checkpoint.results[i].preset)throw Error("Take order mismatch");return {index:i,preset:t.preset,track:label(t.track),take:label(t.take),audio_recorded:false};});return {schema,project:label(data.project),checkpoint,takes,transport:"offline",virtual_only:true,safe_motion_approved:false};}
function create(project,checkpoint,presets,codec){const c=codec.validate(checkpoint,presets);return validate({schema,project,checkpoint:c,takes:c.results.map((r,i)=>({index:i,preset:r.preset,track:"Mic comparison",take:"Take "+(i+1)}))},presets,codec);}
function rename(data,index,track,take,presets,codec){const d=validate(data,presets,codec);if(!Number.isInteger(index)||index<0||index>=d.takes.length)throw Error("Unknown take");d.takes[index].track=label(track);d.takes[index].take=label(take);return d;}
return {schema,validate,create,rename};
});
