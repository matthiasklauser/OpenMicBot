const assert=require("node:assert/strict"),b=require("../software/bom_v09.js");
const rig={enclosure:{width:600,height:800},structure:{side_inset:20,top_inset:30,stage_length:100}};
const req=b.requirements(rig);assert.deepEqual(req[0].reference_lengths_mm,[740,740,560,560,560]);
assert.equal(b.reconcile(req,[])[0].shortfall,null);
assert.equal(b.reconcile(req,[{id:"extrusion",count:2,condition:"verified",evidence:"inspection"}])[0].shortfall,3);
assert.throws(()=>b.requirements({...rig,enclosure:{width:10,height:10}}));
assert.match(b.csv(b.reconcile(req,[])),/740;740;560/);

const cut=b.planCuts([400,300,200],[750,250],3);
assert.deepEqual(cut.unmet,[]);
assert.equal(cut.kerf_loss_mm,9);
assert.equal(cut.remaining_mm,91);
assert.deepEqual(b.planCuts([100],[100],1).unmet,[100]);
assert.deepEqual(b.matchRails([500,400],[450,550]).map(x=>x.candidate_mm),[550,450]);
assert.throws(()=>b.validateStock([{id:"rail",count:2,condition:"verified",lengths_mm:[100]}]));
assert.equal(b.review(rig,[]).cut_plan,null);
assert.equal(b.review(rig,[{id:"extrusion",count:1,condition:"unknown",lengths_mm:[5000]}]).cut_plan,null);

const mount={width:80,height:60,hole_spacing_x:40,hole_spacing_y:30,hole_diameter:5,edge_margin:5};
assert.deepEqual(b.mountingReference(mount).holes,[[-20,-15],[-20,15],[20,-15],[20,15]]);
assert.throws(()=>b.mountingReference({...mount,width:45}));
assert.throws(()=>b.mountingReference({...mount,hole_spacing_x:2}));

const plate={...mount,thickness:6};
assert.equal(b.plateReference(plate).id,"M-01");
assert.equal(b.plateReference(plate).safe_motion_approved,false);
assert.throws(()=>b.plateReference({...plate,thickness:0}));
assert.equal((b.plateScad(plate).match(/cylinder/g)||[]).length,4);
assert.deepEqual(b.assemblyReference(plate,20).axes[0].center,[-20,-15,23]);
assert.throws(()=>b.assemblyReference(plate,-1));

const records=[{id:"M-01",input:plate,center:[10,20,30],yaw:90},{id:"M-02",input:plate,center:[0,0,0],yaw:0}];
const placed=b.placedAssembly(records,10);
assert.deepEqual(placed.plates[0].display_center,[10,20,40]);
assert.deepEqual(placed.plates[1].display_center,[0,0,20]);
assert.equal(placed.items.length,2);
assert.throws(()=>b.placedAssembly([records[0],records[0]]));
assert.throws(()=>b.placedAssembly([{...records[0],center:[0,0]}]));
assert.ok(b.assemblyScad(records).includes("translate([10,20,30]) rotate([0,90,0])"));

const moving=[{...records[0],frame:"yaw",center:[10,0,0],yaw:0}];
const mp=b.placedAssembly(moving,0,{x:100,y:20,z:50,a:90}).plates[0];
assert.ok(Math.abs(mp.center[0]-100)<1e-8);
assert.deepEqual(mp.center.slice(1),[20,40]);
assert.equal(mp.yaw,90);
assert.equal(b.plateConflicts(moving,{x:100,y:20,z:50,a:90},{test:{min:[99,19,39],max:[101,21,41]}}).length,1);
assert.throws(()=>b.placedAssembly([{...records[0],frame:"invalid"}]));

assert.ok(b.rigReferenceScad(moving,{x:100,y:20,z:50,a:90},{frame:{min:[0,0,0],max:[10,20,30]}}).includes("%translate([0,0,0]) cube([10,20,30])"));
assert.ok(b.assemblyInstructions(moving).includes("Attachment frame: yaw"));

const clearance=b.plateClearances([{...records[0],center:[0,0,0],yaw:0}],{x:0,y:0,z:0,a:0},{far:{min:[50,-1,-1],max:[60,1,1]},touch:{min:[40,-1,-1],max:[41,1,1]}});
assert.deepEqual(clearance.map(r=>r.distance_mm),[0,10]);

const datums=b.mountingReview([{...records[0],center:[0,0,0],yaw:0}],{x:0,y:0,z:0,a:0},{mate:{min:[-21,-16,-1],max:[-19,-14,1]}});
assert.deepEqual(datums[0].holes[0].center,[-20,-15,0]);
assert.deepEqual(datums[0].holes[0].possible_mates,["mate"]);
assert.equal(datums[0].verified,false);

const bolted={...records[0],fastener:{diameter:4,length:20,nut:true,washer:true}};
assert.deepEqual(b.fastenerItems([bolted]).map(r=>[r.id,r.count]),[["bolt-4x20",4],["nut-4",4],["washer-4",4]]);
assert.throws(()=>b.placedAssembly([{...bolted,fastener:{...bolted.fastener,diameter:8}}]));

const drive={id:"D-01",kind:"linear_rail",frame:"yaw",size:[10,20,30],center:[10,0,0],yaw:0};
const moved=b.driveComponents([drive],{x:100,y:20,z:50,a:90})[0];
assert.deepEqual(moved.center,[100,20,40]);assert.equal(moved.yaw,90);assert.equal(moved.verified,false);
assert.throws(()=>b.driveComponents([drive,drive]));assert.throws(()=>b.driveComponents([{...drive,size:[0,20,30]}]));
assert.equal(b.driveItems([drive])[0].count,1);

const driveReview=b.driveReview([{...drive,frame:"world",center:[0,0,0]}],[],{x:0,y:0,z:0,a:0},{touch:{min:[5,-1,-1],max:[6,1,1]},far:{min:[15,-1,-1],max:[16,1,1]}});
assert.deepEqual(driveReview.clearances.map(r=>r.distance_mm),[0,10]);assert.equal(driveReview.pairs[0].id,"D-01:touch");assert.equal(driveReview.verified,false);

const kin={kind:"belt",steps:200,microsteps:16,ratio:1,teeth:20,pitch:2,travel:100,speed:10};
assert.equal(b.driveKinematics(kin).steps_per_mm,80);assert.equal(b.driveKinematics(kin).travel_steps,8000);assert.equal(b.driveKinematics(kin).step_hz,800);assert.equal(b.driveKinematics({...kin,kind:"screw",lead:8}).steps_per_mm,400);assert.equal(b.driveKinematics({...kin,ratio:2}).steps_per_mm,160);assert.throws(()=>b.driveKinematics({...kin,pitch:0}));

const profile=b.driveMotionPlan(kin,50);assert.equal(profile.profile,"trapezoidal");assert.ok(Math.abs(profile.duration_s-10.2)<1e-9);assert.equal(profile.samples.length,121);assert.equal(profile.samples[120].step_position,8000);assert.equal(profile.samples[120].speed_mm_s,0);assert.equal(profile.safe_motion_approved,false);
const short=b.driveMotionPlan({...kin,travel:1},50);assert.equal(short.profile,"triangular");assert.ok(short.peak_speed_mm_s<10);assert.throws(()=>b.driveMotionPlan(kin,0));

const syncStart={x:0,y:0,z:0,a:0},syncEnd={x:100,y:-50,z:0,a:90},syncLimits=Object.fromEntries(["x","y","z","a"].map(k=>[k,{speed:10,acceleration:50,steps_per_unit:80}]));
const sync=b.synchronizedMotion(syncStart,syncEnd,syncLimits);assert.deepEqual(sync.samples[120].pose,syncEnd);assert.equal(sync.samples[120].relative_steps.y,-4000);assert.ok(Math.abs(sync.duration_s-10.2)<1e-9);assert.ok(sync.samples.every(p=>Object.values(p.velocity).every(v=>Math.abs(v)<=10+1e-9)));assert.throws(()=>b.synchronizedMotion(syncStart,syncStart,syncLimits));

{
 const {conflictDescription}=require("../software/digital_twin_v09.js");
 const pose={x:0,y:0,z:0,a:0};
 const probe=z=>({probe:{min:[-1,-1,z],max:[1,1,6]}});
 const plates=[records[1]];
 const drives=[{...drive,frame:"world",center:[0,0,0],size:[10,10,6]}];
 for(const z of [3.25,3,2.875]){
  const boxes=probe(z);
  const review=b.driveReview(drives,[],pose,boxes);
  const hits=b.plateConflicts(plates,pose,boxes);
  assert.equal(b.plateClearances(plates,pose,boxes)[0].distance_mm,Math.max(0,z-3));
  assert.equal(review.clearances[0].distance_mm,Math.max(0,z-3));
  for(const pairs of [hits,review.pairs]){
   assert.equal(pairs.length,z>3?0:1);
   if(z>3)continue;
   assert.deepEqual(pairs[0].overlap_mm,[2,2,3-z]);
   assert.equal(pairs[0].size[2],1);
   assert.match(conflictDescription(pairs[0]),z===3?/touch:/ : /Z 0.13 mm/);
  }
 }
 const pair=b.plateConflicts([...plates,{...plates[0],id:"M-03",center:[0,0,6]}],pose,{});
 assert.equal(pair.length,1);
 assert.equal(pair[0].overlap_mm[2],0);
}
