const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const G=require("../software/rig_profiles.js");
const M=require("../software/scene_profile_v09.js");
const preset=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/rig_profiles_v1.json"),"utf8")).presets.compact_1x12;
const original={schema:"openmicbot.rig_profile.v1",units:"mm",verified:false,hardware_enabled:false,
 profile:preset,pose:{x:10,y:15,z:70,a:20},microphone:"e906",connector:"straight"};
let migrated=M.normalize(original,G);
assert.equal(migrated.scene.schema,"openmicbot.scene.v0.9");
assert(migrated.warnings.length);
assert.equal(migrated.scene.rig.enclosure.width,430);
assert.equal(migrated.scene.microphone,"e906");
assert.deepEqual(migrated.scene.manual_capsule_offset_mm,[0,0,0]);
let text=M.exported(migrated.scene,G);
let parsed=M.normalize(JSON.parse(text),G);
assert.deepEqual(parsed.scene,migrated.scene);
assert.deepEqual(parsed.warnings,[]);
assert.equal(parsed.scene.hardware_enabled,false);
for(const value of [true,null]){const bad={...original,hardware_enabled:value};assert.throws(()=>M.normalize(bad,G));}
const bad={...migrated.scene,manual_capsule_offset_mm:[NaN,0,0]};
assert.throws(()=>M.normalize(bad,G));
console.log("Scene migration and round-trip tests passed");
