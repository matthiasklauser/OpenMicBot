const assert=require("assert");
const fs=require("fs"),path=require("path");
const G=require("../software/rig_profiles.js");
const data=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/rig_profiles_v1.json"),"utf8"));
let count=0;
function test(name,fn){fn();count++}
for(const [id,p] of Object.entries(data.presets)){
 test(id+":valid",()=>assert.deepStrictEqual(G.validate(p),[]));
 test(id+":speaker_count",()=>assert(p.speakers.length>=1&&p.speakers.length<=16));
 test(id+":no_hardware_approval",()=>assert.strictEqual(G.analyze(p,{x:0,y:0,z:60,a:0}).safe_motion_approved,false));
 test(id+":range_suggestions",()=>{const r=G.suggestedTravel(p);assert(r.valid,id+" invalid suggestions");assert(r.z[0]>p.enclosure.margin)});
}
test("editable_width",()=>{let p=G.clone(data.presets.vertical_2x12);const before=G.analyze(p,{x:0,y:0,z:60,a:0});p.enclosure.width=260;const after=G.analyze(p,{x:0,y:0,z:60,a:0});assert(!before.warnings.includes("speaker_1:outside_enclosure_outline"));assert(after.warnings.includes("speaker_1:outside_enclosure_outline"))});
test("editable_depth",()=>{let p=G.clone(data.presets.compact_1x12);const before=G.analyze(p,{x:0,y:0,z:60,a:0});p.enclosure.depth=110;const after=G.analyze(p,{x:0,y:0,z:60,a:0});assert(!before.warnings.includes("depth_stage:z_high"));assert(after.warnings.includes("depth_stage:z_high"))});
test("arbitrary_speaker_centers",()=>{let p=G.clone(data.presets.quad_4x12);p.speakers[0].x=-10000;assert(G.analyze(p,{x:0,y:0,z:60,a:0}).warnings.includes("speaker_1:outside_enclosure_outline"))});
test("empty_speakers_invalid",()=>{let p=G.clone(data.presets.compact_1x12);p.speakers=[];assert(G.validate(p).length)});
test("margin_invalid",()=>{let p=G.clone(data.presets.compact_1x12);p.enclosure.margin=500;assert(G.validate(p).length)});
test("travel_not_modified_by_suggestion",()=>{let p=G.clone(data.presets.vertical_2x12),old=JSON.stringify(p.travel);G.suggestedTravel(p);assert.strictEqual(JSON.stringify(p.travel),old)});
test("travel_axis_outside_warns",()=>{const p=data.presets.horizontal_2x12;assert(G.analyze(p,{x:999,y:0,z:60,a:0}).warnings.includes("axis_range:x"))});
test("cassette_grille_warning_in_old_geometry",()=>{const p=data.presets.vertical_2x12;assert(G.analyze(p,{x:0,y:0,z:30,a:0}).warnings.includes("pivot_cassette:z_low"))});
test("sampled_move_returns_no_approval",()=>{const p=data.presets.compact_1x12;const q=G.sweep(p,{x:0,y:0,z:60,a:0},{x:0,y:0,z:30,a:0});assert.strictEqual(q.sample_count,121);assert.strictEqual(q.safe_motion_approved,false)});
test("unrealistic_margin_cannot_generate_ranges",()=>{const p=G.clone(data.presets.compact_1x12);p.enclosure.margin=300;assert.throws(()=>G.suggestedTravel(p))});
test("adapter_updates_enclosure_and_travel",()=>{const p=data.presets.horizontal_2x12;const core=require("../software/mechanical_layout.js");const adapted=G.micCheckerConfig(p,core.config);assert.strictEqual(adapted.width,790);assert.deepStrictEqual(adapted.travel.x,[-240,240]);assert.strictEqual(core.check({x:0,y:0,z:100,a:0},"SM57","right-angle",adapted).warnings.includes("xlr:z_high"),false)});
test("adapter_follows_tiny_depth",()=>{let p=G.clone(data.presets.compact_1x12);p.enclosure.depth=110;const core=require("../software/mechanical_layout.js");const cfg=G.micCheckerConfig(p,core.config);assert(core.check({x:0,y:0,z:60,a:0},"MD421","straight",cfg).warnings.includes("xlr:z_high"))});
test("reject_missing_structural_dimensions",()=>{let p=G.clone(data.presets.compact_1x12);delete p.structure.stage_length;assert(G.validate(p).includes("Invalid structure.stage_length"))});
console.log(count+" configurable rig profile assertions passed");
