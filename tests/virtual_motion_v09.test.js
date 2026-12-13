const assert=require("node:assert/strict"),{create}=require("../software/virtual_motion_v09.js");
const limits=Object.fromEntries(["x","y","z","a"].map(k=>[k,{min:-100,max:100,home:0}]));
const c=create(limits),p={x:10,y:20,z:30,a:40};
assert.throws(()=>c.enqueue(p));assert.equal(c.home().state,"idle");
assert.throws(()=>c.enqueue({...p,x:101}));c.enqueue(p);c.enqueue({...p,x:20});assert.equal(c.tick().pose.x,10);
assert.equal(c.stop().queued,0);assert.equal(c.snapshot().pose,null);assert.throws(()=>c.home());assert.throws(()=>c.enqueue(p));assert.equal(c.reset().state,"unhomed");assert.throws(()=>c.enqueue(p));c.home();c.enqueue(p);assert.equal(c.tick().state,"idle");assert.equal(c.snapshot().safe_motion_approved,false);
