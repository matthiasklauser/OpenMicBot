const assert=require("node:assert/strict");
const {build}=require("../software/digital_twin_v09.js");
for(const width of [400,800,1200]){
 const scene=build({enclosure:{width,height:600,depth:300},speakers:[{x:20,y:30,diameter:200}]},{microphone:{min:[0,0,10],max:[20,40,100]}});
 assert.equal(scene.objects.find(o=>o.id==="cabinet-right").center[0],width/2-9);
 assert.deepEqual(scene.objects.find(o=>o.id==="microphone").size,[20,40,90]);
 assert.equal(scene.objects.find(o=>o.id==="speaker-0").profile.at(-1)[0],100);
 assert.equal(scene.safe_motion_approved,false);
}
