const assert=require("node:assert/strict"),{create}=require("../software/virtual_motion_v09.js");
const limits=Object.fromEntries(["x","y","z","a"].map(k=>[k,{min:-100,max:100,home:0}]));
const c=create(limits),p={x:10,y:20,z:30,a:40};
assert.throws(()=>c.enqueue(p));assert.equal(c.home().state,"idle");
assert.throws(()=>c.enqueue({...p,x:101}));c.enqueue(p);c.enqueue({...p,x:20});assert.equal(c.tick().pose.x,10);
assert.equal(c.stop().queued,0);assert.equal(c.snapshot().pose,null);assert.throws(()=>c.home());assert.throws(()=>c.enqueue(p));assert.equal(c.reset().state,"unhomed");assert.throws(()=>c.enqueue(p));c.home();c.enqueue(p);assert.equal(c.tick().state,"idle");assert.equal(c.snapshot().safe_motion_approved,false);

const planner=require("../software/bom_v09.js").synchronizedMotion,axisLimits=Object.fromEntries(["x","y","z","a"].map(k=>[k,{speed:10,acceleration:50,steps_per_unit:80}]));const timed=create(limits);timed.home();timed.enqueue(p);let mid=timed.advance(1,planner,axisLimits);assert.equal(mid.state,"running");assert.ok(mid.pose.a>0&&mid.pose.a<40);assert.throws(()=>timed.tick());assert.equal(timed.advance(100,planner,axisLimits).state,"idle");assert.deepEqual(timed.snapshot().pose,p);assert.equal(timed.snapshot().completed,1);timed.enqueue({x:100,y:0,z:0,a:0});timed.advance(100,planner,axisLimits);assert.equal(timed.snapshot().endstops.x.max,true);timed.stop();assert.equal(timed.snapshot().endstops,null);
