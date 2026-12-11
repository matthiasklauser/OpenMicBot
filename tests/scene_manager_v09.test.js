const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const G=require("../software/rig_profiles.js");
const P=require("../software/scene_profile_v09.js");
const {Manager}=require("../software/scene_manager_v09.js");
class Memory{constructor(){this.entries={}}getItem(k){return this.entries[k]??null}setItem(k,v){this.entries[k]=v}}
const rig=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/rig_profiles_v1.json"),"utf8")).presets.horizontal_2x12;
const scene={schema:"openmicbot.scene.v0.9",units:"mm",
 hardware_enabled:false,verified:false,rig,
 microphone:"MD421",connector:"straight",manual_capsule_offset_mm:[4,0,-1],
 pose:{x:-175,y:0,z:60,a:15}};
let s=new Memory(),m=new Manager(s,P,G);
assert.deepEqual(m.list(),[]);
assert.equal(m.save(" Wide 2x12 ",scene),"Wide 2x12");
assert.equal(m.list().length,1);
assert.deepEqual(m.load("Wide 2x12"),scene);
assert.throws(()=>m.save("Wide 2x12",scene),/confirm overwrite/);
const mutated=JSON.parse(JSON.stringify(scene));mutated.rig.enclosure.width=820;
m.save("Wide 2x12",mutated,{overwrite:true});
assert.equal(m.load("Wide 2x12").rig.enclosure.width,820);
m.duplicate("Wide 2x12","Copy");
assert.equal(m.list().length,2);
assert.throws(()=>m.duplicate("Copy","Wide 2x12"));
assert.equal(m.rename("Copy","Alternative"),"Alternative");
assert.throws(()=>m.rename("Alternative","Wide 2x12"));
assert.throws(()=>m.remove("Alternative"));
m.remove("Alternative",{confirmed:true});
assert.deepEqual(m.list().map(x=>x.name),["Wide 2x12"]);
assert.throws(()=>m.save("<script>",scene));
assert.throws(()=>m.save("x",{...scene,hardware_enabled:true}));
assert.equal(m.load("Wide 2x12").hardware_enabled,false);
assert.equal(m.load("Wide 2x12").verified,false);
assert.equal(m.load("Wide 2x12").manual_capsule_offset_mm[0],4);
console.log("Offline scene manager tests passed");
