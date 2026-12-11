const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const G=require("../software/geometry_v09.js");
const profiles=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/rig_profiles_v1.json"),"utf8")).presets;
const contract=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/geometry_contract_v09.json"),"utf8"));
let count=0;function test(label,fn){fn();count++;}
const scene=(key="vertical_2x12",mic="SM57",connector="right-angle",offset=[0,0,0])=>({
 schema:"openmicbot.scene.v0.9",units:"mm",verified:false,hardware_enabled:false,
 rig:JSON.parse(JSON.stringify(profiles[key])),microphone:mic,connector,
 manual_capsule_offset_mm:offset});
test("four profiles x three microphones x two connectors",()=>{
 for(const profile of Object.keys(profiles))for(const mic of ["SM57","MD421","e906"])
 for(const connector of ["straight","right-angle"]){
  const report=G.sceneCheck(scene(profile,mic,connector),contract,{x:0,y:0,z:50,a:0});
  assert.equal(report.safe_motion_approved,false);
  assert("pivot_cassette" in report.aabbs_mm);
  assert("xlr" in report.aabbs_mm);
 }
});
test("legacy pivot grille conflict",()=>assert(
 G.sceneCheck(scene(),contract,{x:0,y:175,z:30,a:0}).warnings.includes("enclosure:pivot_cassette:z_low")));
test("md421 XLR rear boundary",()=>assert(
 G.sceneCheck(scene("vertical_2x12","MD421","straight"),contract,{x:0,y:175,z:96,a:0}).warnings.includes("enclosure:xlr:z_high")));
test("e906 downward XLR and Y enclosure",()=>assert(
 G.sceneCheck(scene("vertical_2x12","e906","straight"),contract,{x:0,y:-240,z:50,a:0}).warnings.includes("enclosure:xlr:y_low")));
test("manual capsule x offset creates off-axis warning",()=>{
 const r=G.sceneCheck(scene("vertical_2x12","SM57","straight",[4,1,0]),contract,{x:0,y:0,z:50,a:90});
 assert(r.warnings.includes("alignment:capsule_off_axis"));
 assert(Math.abs(r.capsule_world_mm[2]+4-50)<1e-8);
});
test("pure vertical offset is not radial off-axis",()=>{
 const r=G.sceneCheck(scene("vertical_2x12","SM57","straight",[0,10,0]),contract,{x:0,y:0,z:50,a:0});
 assert(!r.warnings.includes("alignment:capsule_off_axis"));
});
test("invalid scene cannot claim hardware",()=>{
 const p=scene();p.hardware_enabled=true;
 assert.throws(()=>G.sceneCheck(p,contract,{x:0,y:0,z:50,a:0}));
});
test("invalid negative depth rejected",()=>{
 const p=scene();p.rig.enclosure.depth=-5;
 assert.throws(()=>G.sceneCheck(p,contract,{x:0,y:0,z:50,a:0}));
});
test("invalid pose NaN rejected",()=>assert.throws(
 ()=>G.sceneCheck(scene(),contract,{x:NaN,y:0,z:50,a:0})));
test("sweep 121 poses and no approval",()=>{
 const r=G.sweep(scene(),contract,{x:0,y:175,z:50,a:0},{x:0,y:175,z:30,a:0});
 assert.equal(r.samples,121);
 assert(r.warnings.includes("enclosure:pivot_cassette:z_low"));
 assert.equal(r.safe_motion_approved,false);
});
test("yaw rotates XZ mathematically",()=>{
 assert(Math.abs(G.rotate(1,0,90)[0])<1e-9);
 assert(Math.abs(G.rotate(1,0,90)[1]+1)<1e-9);
});
console.log(count+" v0.9 geometry assertions passed");
