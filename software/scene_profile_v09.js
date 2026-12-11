/* Versioned OpenMicBot scene import/export. Never promotes simulation files
 * to machine calibration. Preserves imported custom enclosure dimensions.
 */
(function(root){"use strict";
const clone=o=>JSON.parse(JSON.stringify(o));
const available={SM57:true,MD421:true,e906:true};
const connectors={"straight":true,"right-angle":true};
function normalize(payload,profileLibrary){
 if(!payload||typeof payload!=="object"||payload.hardware_enabled!==false||
   payload.verified!==false||payload.units!=="mm")
  throw Error("Profile must be unverified, mm, and hardware-disabled");
 let scene,warnings=[];
 if(payload.schema==="openmicbot.rig_profile.v1"){
  scene={schema:"openmicbot.scene.v0.9",units:"mm",
   hardware_enabled:false,verified:false,rig:clone(payload.profile),
   microphone:payload.microphone||"SM57",
   connector:payload.connector||"right-angle",
   manual_capsule_offset_mm:[0,0,0],
   pose:payload.pose||{x:0,y:0,z:50,a:0}};
  warnings.push("Migrated legacy v0.7 profile; assumed zero capsule alignment offset is NOT measured.");
 }else if(payload.schema==="openmicbot.scene.v0.9"){
  scene=clone(payload);
 }else throw Error("Unsupported profile schema/version");
 const cfg=profileLibrary||((typeof module!=="undefined"&&module.exports)?
   require("./rig_profiles.js"):root.OMBConfig);
 const problems=cfg.validate(scene.rig);
 if(problems.length)throw Error(problems.join("; "));
 if(!available[scene.microphone]||!connectors[scene.connector])
  throw Error("Unsupported mic or connector");
 const offsets=scene.manual_capsule_offset_mm;
 if(!Array.isArray(offsets)||offsets.length!==3||
    offsets.some(v=>typeof v!=="number"||!Number.isFinite(v)))
  throw Error("Invalid capsule-offset fields");
 const pose=scene.pose||{x:0,y:0,z:50,a:0};
 for(const a of ["x","y","z","a"])
  if(typeof pose[a]!=="number"||!Number.isFinite(pose[a]))
   throw Error("Invalid pose."+a);
 scene.pose=clone(pose);
 scene.verified=false;scene.hardware_enabled=false;
 return {scene,warnings};
}
function exported(scene,profileLibrary){
 const result=normalize(scene,profileLibrary);
 return JSON.stringify(result.scene,null,2)+"\n";
}
const api={normalize,exported};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBSceneProfileV09=api;
})(this);
