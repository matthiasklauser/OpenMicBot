const assert=require("node:assert/strict");
const {build}=require("../software/digital_twin_v09.js");
for(const width of [400,800,1200]){
 const scene=build({enclosure:{width,height:600,depth:300},speakers:[{x:20,y:30,diameter:200}]},{microphone:{min:[0,0,10],max:[20,40,100]}});
 assert.equal(scene.objects.find(o=>o.id==="cabinet-right").center[0],width/2-9);
 assert.deepEqual(scene.objects.find(o=>o.id==="microphone").size,[20,40,90]);
 assert.equal(scene.objects.find(o=>o.id==="speaker-0").profile.at(-1)[0],100);
 assert.equal(scene.safe_motion_approved,false);
}

for(const diameter of [100,200,305]){
 const speakers=[{x:-200,y:0,diameter},{x:200,y:0,diameter}];
 const scene=build({enclosure:{width:800,height:600,depth:300},speakers},{});
 const baffle=scene.objects.find(o=>o.id==="cabinet-baffle");
 assert.deepEqual(baffle.holes,speakers.map(s=>({x:s.x,y:s.y,r:s.diameter*.46})));
 assert.equal(scene.objects.filter(o=>o.id.startsWith("speaker-screw-")).length,16);
 assert.equal(scene.objects.filter(o=>o.id.startsWith("speaker-rim-")).length,2);
 assert.equal(scene.physically_verified,false);
}

const profile=build({enclosure:{width:800,height:600,depth:300},speakers:[{x:0,y:0,diameter:200}]},{}).objects.find(o=>o.id==="speaker-0").profile;
assert.ok(profile[2][1]>profile[0][1],"dust cap rises above recessed cone");
assert.ok(profile[4][1]<0,"surround projects forward");

for(const axis of [0,1,2]){
 const size=[20,30,40];size[axis]=150;
 const scene=build({enclosure:{width:800,height:600,depth:300},speakers:[]},{microphone:{min:[0,0,0],max:size},xlr:{min:[0,0,0],max:size}});
 for(const id of ["microphone","xlr"]){
 const v=scene.objects.find(o=>o.id===id+"-visual");
 assert.equal(v.axis,axis);
 assert.deepEqual(v.center,size.map(x=>x/2));
 assert.ok(v.profile.every(([r,z])=>r<=Math.min(...size.filter((_,i)=>i!==axis))/2&&Math.abs(z)<=75));
 assert.deepEqual(scene.objects.find(o=>o.id===id).size,size);
 }
}
