const assert=require("node:assert/strict"),s=require("../software/studio_scene_v09.js");
for(const diameter of [100,305,450]){const r=s.speaker({x:20,y:30,diameter});assert.equal(r.faces.length,288);assert.equal(r.screws.length,8);assert.ok(r.faces.every(f=>f.points.every(p=>Math.hypot(p[0]-20,p[1]-30)<=diameter/2+1e-8)));}
const e={width:600,height:800,depth:400};assert.ok(s.room(e)[0].points.every(p=>p[1]===-400));
