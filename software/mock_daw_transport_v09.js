(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OMBMockDawTransportV09=api;})(globalThis,function(){
"use strict";
function create(){let connected=false,markers=[],ids=new Map();
function status(){return {connected,markers:markers.map(m=>({...m})),transport:"mock",audio_recorded:false,virtual_only:true,safe_motion_approved:false};}
function connect(){connected=true;return status();}
function disconnect(){connected=false;return status();}
function publish(marker){if(!connected)throw Error("Mock transport disconnected");if(!marker||typeof marker.id!=="string"||!marker.id.trim()||marker.id.length>120||!Number.isInteger(marker.index)||marker.index<0||typeof marker.preset!=="string"||!marker.preset.trim()||marker.preset.length>120)throw Error("Invalid marker");const m={id:marker.id,index:marker.index,preset:marker.preset,audio_recorded:false};if(ids.has(m.id)){if(JSON.stringify(ids.get(m.id))!==JSON.stringify(m))throw Error("Conflicting marker ID");return status();}if(markers.length>=1024)throw Error("Mock marker limit reached");if(m.index!==markers.length)throw Error("Unexpected marker index");markers.push(m);ids.set(m.id,m);return status();}
return {connect,disconnect,publish,status};}
return {create};
});
